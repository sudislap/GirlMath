from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, r2_score

BOOST_ALGO = "GradientBoosting"
try:
    from lightgbm import LGBMRegressor
    BOOST_ALGO = "LightGBM"
except ImportError:
    try:
        from xgboost import XGBRegressor
        BOOST_ALGO = "XGBoost"
    except ImportError:
        pass

app = FastAPI(title="GirlMath 30 Gunluk Rutin Odeme Ensemble API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FEATURE_COLS = [
    "elapsed_day",
    "remaining_days",
    "income",
    "current_spend",
    "daily_pace",
    "last_3d_pace",
    "momentum_ratio",
    "budget_usage_ratio",
]


def extract_features(daily_spends: list[float], income: float, period_days: int = 30) -> dict:
    elapsed_day = max(1, min(period_days, len(daily_spends)))
    remaining_days = max(0, period_days - elapsed_day)
    current_spend = float(np.sum(daily_spends)) if daily_spends else 0.0
    daily_pace = current_spend / elapsed_day

    last_3 = daily_spends[max(0, len(daily_spends) - 3):]
    last_3d_pace = float(np.mean(last_3)) if last_3 else daily_pace

    prev_days = daily_spends[:max(1, len(daily_spends) - 3)]
    prev_pace = float(np.mean(prev_days)) if prev_days else daily_pace
    momentum_ratio = last_3d_pace / max(1.0, prev_pace)

    safe_income = max(1000.0, float(income))
    budget_usage_ratio = current_spend / safe_income

    return {
        "elapsed_day": float(elapsed_day),
        "remaining_days": float(remaining_days),
        "income": safe_income,
        "current_spend": current_spend,
        "daily_pace": daily_pace,
        "last_3d_pace": last_3d_pace,
        "momentum_ratio": momentum_ratio,
        "budget_usage_ratio": budget_usage_ratio,
    }


def generate_30d_dataset(n_samples: int = 800, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    period_days = 30

    for _ in range(n_samples):
        elapsed_day = int(rng.integers(6, 27))
        income = float(rng.choice([25000, 32000, 38000, 42500, 48000, 55000]))
        base_daily = float(rng.uniform(450, 1400))
        acceleration = float(rng.uniform(0.85, 1.80))
        weekend_mult = float(rng.uniform(1.05, 1.35))

        spends = []
        for d in range(1, period_days + 1):
            phase = 1.0 if d <= elapsed_day else acceleration
            wk = weekend_mult if (d % 7 in (0, 6)) else 1.0
            noise = float(rng.normal(1.0, 0.10))
            spends.append(max(80.0, base_daily * phase * wk * noise))

        feat = extract_features(spends[:elapsed_day], income, period_days=period_days)
        feat["total_30d_spend"] = float(np.sum(spends))
        rows.append(feat)

    return pd.DataFrame(rows)


def train_models():
    df = generate_30d_dataset(800, seed=42)
    split = int(len(df) * 0.8)
    X_train, y_train = df[FEATURE_COLS].iloc[:split], df["total_30d_spend"].iloc[:split]
    X_test, y_test = df[FEATURE_COLS].iloc[split:], df["total_30d_spend"].iloc[split:]

    rf = RandomForestRegressor(
        n_estimators=220,
        max_depth=10,
        min_samples_leaf=3,
        random_state=42,
        n_jobs=-1,
    ).fit(X_train, y_train)

    if BOOST_ALGO == "LightGBM":
        boost = LGBMRegressor(
            n_estimators=200,
            max_depth=5,
            learning_rate=0.05,
            subsample=0.85,
            random_state=42,
            verbose=-1,
        )
    elif BOOST_ALGO == "XGBoost":
        boost = XGBRegressor(
            n_estimators=200,
            max_depth=4,
            learning_rate=0.05,
            subsample=0.85,
            colsample_bytree=0.85,
            random_state=42,
        )
    else:
        boost = GradientBoostingRegressor(
            n_estimators=200,
            max_depth=4,
            learning_rate=0.05,
            subsample=0.85,
            random_state=42,
        )

    boost.fit(X_train, y_train)

    rule_p = X_test["current_spend"] + X_test["daily_pace"] * X_test["remaining_days"]
    rf_p = np.maximum(X_test["current_spend"], rf.predict(X_test))
    boost_p = np.maximum(X_test["current_spend"], boost.predict(X_test))
    ens_p = 0.50 * rf_p + 0.50 * boost_p

    metrics = {
        "boosting_algo": BOOST_ALGO,
        "rule_based_mae": round(float(mean_absolute_error(y_test, rule_p)), 0),
        "rf_mae": round(float(mean_absolute_error(y_test, rf_p)), 0),
        "boost_mae": round(float(mean_absolute_error(y_test, boost_p)), 0),
        "ensemble_mae": round(float(mean_absolute_error(y_test, ens_p)), 0),
        "ensemble_r2": round(float(r2_score(y_test, ens_p)), 4),
    }
    return rf, boost, metrics


RF_MODEL, BOOST_MODEL, METRICS = train_models()


class RoutineItem(BaseModel):
    ad: str
    tarih: str
    tutar: float


class PeriodForecastRequest(BaseModel):
    daily_spends: list[float]
    income: float = 42500.0
    current_spend: float = 0.0
    routine_payments: list[RoutineItem] = []


@app.post("/api/girlmath-30d")
def analyze_30d(req: PeriodForecastRequest):
    period_days = 30
    spends = req.daily_spends if req.daily_spends else ([req.current_spend / 15.0] * 15 if req.current_spend > 0 else [600.0] * 15)
    elapsed = max(1, min(period_days, len(spends)))
    remaining = max(0, period_days - elapsed)

    actual_spend = float(req.current_spend) if req.current_spend > 0 else float(np.sum(spends))
    daily_pace = actual_spend / elapsed

    rule_spend = float(actual_spend + daily_pace * remaining)
    rule_balance = float(req.income - rule_spend)

    feat = extract_features(spends, req.income, period_days=period_days)
    feat["current_spend"] = actual_spend
    feat["daily_pace"] = daily_pace
    X_in = pd.DataFrame([feat])[FEATURE_COLS]

    rf_spend = float(max(actual_spend, RF_MODEL.predict(X_in)[0]))
    boost_spend = float(max(actual_spend, BOOST_MODEL.predict(X_in)[0]))
    ens_spend = float(0.50 * rf_spend + 0.50 * boost_spend)
    ml_balance = float(req.income - ens_spend)

    total_routines = float(sum(float(r.tutar) for r in req.routine_payments))

    rule_covered = max(0.0, min(total_routines, rule_balance)) if total_routines > 0 else 0.0
    rule_pct = 100.0 if total_routines == 0 else round((rule_covered / total_routines) * 100, 1)

    ml_covered = max(0.0, min(total_routines, ml_balance)) if total_routines > 0 else 0.0
    ml_pct = 100.0 if total_routines == 0 else round((ml_covered / total_routines) * 100, 1)

    r_pool = rule_balance
    m_pool = ml_balance
    routines_out = []
    for r in req.routine_payments:
        amt = float(r.tutar)
        r_ok = r_pool >= amt
        if r_ok:
            r_pool -= amt
        m_ok = m_pool >= amt
        if m_ok:
            m_pool -= amt
        routines_out.append({
            "ad": r.ad,
            "tarih": r.tarih,
            "tutar": amt,
            "rule_ok": r_ok,
            "ml_ok": m_ok,
        })

    return {
        "boosting_algo": BOOST_ALGO,
        "total_routine_amount": round(total_routines, 0),
        "rule_based": {
            "forecast_spend": round(rule_spend, 0),
            "forecast_balance": round(rule_balance, 0),
            "covered_amount": round(rule_covered, 0),
            "coverage_pct": rule_pct,
        },
        "ml_ensemble": {
            "rf_bagging_spend": round(rf_spend, 0),
            "boosting_spend": round(boost_spend, 0),
            "ensemble_spend": round(ens_spend, 0),
            "ensemble_balance": round(ml_balance, 0),
            "covered_amount": round(ml_covered, 0),
            "coverage_pct": ml_pct,
        },
        "routines": routines_out,
        "metrics": METRICS,
    }
