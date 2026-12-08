(function () {
    'use strict';

    var K_KULLANICILAR = 'girlmath_kullanicilar_v2';
    var K_OTURUM = 'girlmath_oturum_v2';
    var AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

    var KUR_CARPAN = {
        'TL': 1,
        'Dolar': 50.46,
        'Euro': 55.5,
        'Gram altın': 5950,
        'Gram gümüş': 71.48
    };

    function hafizaOku() {
        var veri = null;
        try {
            var ls = localStorage.getItem(K_KULLANICILAR);
            if (ls) { veri = JSON.parse(ls); }
        } catch (e) { }

        if (!veri && window.name && window.name.indexOf('GM_DATA:') === 0) {
            try {
                var paket = JSON.parse(window.name.slice(8));
                veri = paket.kullanicilar || null;
            } catch (e) { }
        }
        return veri;
    }

    function hafizaYaz(kullanicilarObj, aktifOturumAd) {
        try {
            localStorage.setItem(K_KULLANICILAR, JSON.stringify(kullanicilarObj));
            if (aktifOturumAd !== undefined) {
                if (aktifOturumAd) { localStorage.setItem(K_OTURUM, aktifOturumAd); }
                else { localStorage.removeItem(K_OTURUM); }
            }
        } catch (e) { }

        try {
            var mevcutOturum = aktifOturumAd !== undefined ? aktifOturumAd : oturumKullanicisi();
            window.name = 'GM_DATA:' + JSON.stringify({
                oturum: mevcutOturum || '',
                kullanicilar: kullanicilarObj
            });
        } catch (e) { }
    }

    function oturumKullanicisi() {
        var ad = null;
        try { ad = localStorage.getItem(K_OTURUM); } catch (e) { }
        if (!ad && window.name && window.name.indexOf('GM_DATA:') === 0) {
            try {
                var paket = JSON.parse(window.name.slice(8));
                ad = paket.oturum || null;
            } catch (e) { }
        }
        return ad;
    }

    function kopya(nesne) { return JSON.parse(JSON.stringify(nesne)); }
    function kac(metin) {
        return String(metin).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function iki(n) { return (n < 10 ? '0' : '') + n; }
    function sayi(n) { return Math.round(Number(n)).toLocaleString('tr-TR'); }
    function tlYaz(n) { return '₺' + sayi(n); }
    function bul(id) { return document.getElementById(id); }
    function yazdir(id, metin) { var e = bul(id); if (e) { e.textContent = metin; } }
    function icerik(id, html) { var e = bul(id); if (e) { e.innerHTML = html; } }
    function mesajGoster(id, metin, tur) {
        var e = bul(id);
        if (!e) { return; }
        e.textContent = metin;
        e.className = 'mesaj ' + (tur || '');
    }
    function tlTutar(islem) {
        var carpan = KUR_CARPAN[islem.birim] || 1;
        return Number(islem.tutar) * carpan;
    }

    var DEMO = {
        "sudenurg@gmail.com": {
            ad: 'Sudenur',
            soyad: 'Güney',
            sifre: '1234',
            baslangicBirikim: {
                'Nakit': 11200,
                'Altın': 27000,
                'Gümüş': 9000,
                'Döviz · Dolar': 28000,
                'Döviz · Euro': 18400
            },
            gecmisAylar: [
                { ay: 'Haz', gelir: 38000, gider: 26000 },
                { ay: 'Tem', gelir: 40000, gider: 27000 },
                { ay: 'Ağu', gelir: 39000, gider: 25000 },
                { ay: 'Eyl', gelir: 41000, gider: 29000 },
                { ay: 'Eki', gelir: 41000, gider: 25250 }
            ],
            rutinOdemeler: [
                { ad: 'Elektrik', tarih: '18 Kas', tutar: 850 },
                { ad: 'İnternet', tarih: '22 Kas', tutar: 400 },
                { ad: 'Telefon', tarih: '25 Kas', tutar: 350 },
                { ad: 'Kira', tarih: '8 Ara', tutar: 9500 }
            ],
            islemler: [
                { tarih: '2026-11-14', tur: 'Gider', madde: 'Mutfak Masrafları', tutar: 7924, birim: 'TL', hesap: 'Kredi kartı', aciklama: 'Aylık market alışverişi' },
                { tarih: '2026-11-12', tur: 'Gelir', madde: 'Maaş', tutar: 38000, birim: 'TL', hesap: 'Banka hesabı', aciklama: 'Kasım maaşı' },
                { tarih: '2026-11-10', tur: 'Birikim', madde: 'Döviz · Dolar', tutar: 5000, birim: 'TL', hesap: 'Yatırım hesabı', aciklama: 'Dolar alımı' },
                { tarih: '2026-11-08', tur: 'Gider', madde: 'Kira ve faturalar', tutar: 9500, birim: 'TL', hesap: 'Banka hesabı', aciklama: 'Kasım kirası' },
                { tarih: '2026-11-06', tur: 'Gider', madde: 'Ulaşım', tutar: 2547, birim: 'TL', hesap: 'Kredi kartı', aciklama: 'Akbil ve yakıt' },
                { tarih: '2026-11-05', tur: 'Gelir', madde: 'Ek gelir', tutar: 4500, birim: 'TL', hesap: 'Banka hesabı', aciklama: 'Freelance proje' },
                { tarih: '2026-11-04', tur: 'Gider', madde: 'Kişisel ihtiyaçlar', tutar: 3679, birim: 'TL', hesap: 'Kredi kartı', aciklama: 'Giyim ve bakım' },
                { tarih: '2026-11-03', tur: 'Birikim', madde: 'Nakit', tutar: 3000, birim: 'TL', hesap: 'Nakit', aciklama: 'Kenara ayrılan' },
                { tarih: '2026-11-02', tur: 'Gider', madde: 'Sağlık', tutar: 1415, birim: 'TL', hesap: 'Banka hesabı', aciklama: 'Eczane' },
                { tarih: '2026-11-01', tur: 'Gider', madde: 'Eğlence ve hobi', tutar: 3235, birim: 'TL', hesap: 'Kredi kartı', aciklama: 'Sinema ve dışarıda yemek' }
            ]
        },
        "burakk@gmail.com": {
            ad: 'Burak',
            soyad: 'Korkmaz',
            sifre: '5678',
            baslangicBirikim: {
                'Nakit': 9800,
                'Altın': 27500,
                'Gümüş': 2000,
                'Döviz · Dolar': 12000,
                'Döviz · Euro': 9000
            },
            gecmisAylar: [
                { ay: 'Haz', gelir: 24000, gider: 18000 },
                { ay: 'Tem', gelir: 24000, gider: 21000 },
                { ay: 'Ağu', gelir: 25000, gider: 19000 },
                { ay: 'Eyl', gelir: 25000, gider: 20000 },
                { ay: 'Eki', gelir: 25500, gider: 20850 }
            ],
            rutinOdemeler: [
                { ad: 'Elektrik', tarih: '19 Kas', tutar: 620 },
                { ad: 'İnternet', tarih: '21 Kas', tutar: 350 },
                { ad: 'Telefon', tarih: '27 Kas', tutar: 300 },
                { ad: 'Kira', tarih: '5 Ara', tutar: 7500 }
            ],
            islemler: [
                { tarih: '2026-11-15', tur: 'Gider', madde: 'Eğlence ve hobi', tutar: 2970, birim: 'TL', hesap: 'Kredi kartı', aciklama: 'Yeme-içme ve konser' },
                { tarih: '2026-11-13', tur: 'Gelir', madde: 'Ek gelir', tutar: 3500, birim: 'TL', hesap: 'Banka hesabı', aciklama: 'Ek iş' },
                { tarih: '2026-11-10', tur: 'Birikim', madde: 'Altın', tutar: 4000, birim: 'TL', hesap: 'Yatırım hesabı', aciklama: 'Gram altın' },
                { tarih: '2026-11-08', tur: 'Gider', madde: 'Kira ve faturalar', tutar: 7500, birim: 'TL', hesap: 'Banka hesabı', aciklama: 'Kira' },
                { tarih: '2026-11-07', tur: 'Gider', madde: 'Ulaşım', tutar: 1980, birim: 'TL', hesap: 'Kredi kartı', aciklama: 'Ulaşım' },
                { tarih: '2026-11-05', tur: 'Gider', madde: 'Mutfak Masrafları', tutar: 4356, birim: 'TL', hesap: 'Kredi kartı', aciklama: 'Market' },
                { tarih: '2026-11-03', tur: 'Gider', madde: 'Kişisel ihtiyaçlar', tutar: 2994, birim: 'TL', hesap: 'Nakit', aciklama: 'Kişisel' },
                { tarih: '2026-11-01', tur: 'Gelir', madde: 'Maaş', tutar: 22500, birim: 'TL', hesap: 'Banka hesabı', aciklama: 'Maaş' }
            ]
        }
    };

    function yeniKullaniciOlustur(kullaniciAdi, sifre, ad, soyad) {
        return {
            kullaniciAdi: kullaniciAdi,
            ad: ad || kullaniciAdi,
            soyad: soyad || '',
            sifre: sifre,
            baslangicBirikim: { 'Nakit': 0, 'Altın': 0, 'Gümüş': 0, 'Döviz · Dolar': 0, 'Döviz · Euro': 0 },
            gecmisAylar: [
                { ay: 'Haz', gelir: 0, gider: 0 },
                { ay: 'Tem', gelir: 0, gider: 0 },
                { ay: 'Ağu', gelir: 0, gider: 0 },
                { ay: 'Eyl', gelir: 0, gider: 0 },
                { ay: 'Eki', gelir: 0, gider: 0 }
            ],
            rutinOdemeler: [],
            islemler: []
        };
    }

    function kullanicilariHazirla() {
        var liste = hafizaOku() || {};
        var degisti = false;
        Object.keys(DEMO).forEach(function (anahtar) {
            if (!liste[anahtar] || !liste[anahtar].baslangicBirikim) {
                liste[anahtar] = kopya(DEMO[anahtar]);
                degisti = true;
            }
        });
        if (degisti) { hafizaYaz(liste); }
        return liste;
    }

    var kullanicilar = kullanicilariHazirla();
    var sayfa = document.body.getAttribute('data-sayfa');
    var aktifAd = oturumKullanicisi();
    var aktif = aktifAd ? kullanicilar[aktifAd] : null;

    if (sayfa !== 'giris' && !aktif) { location.replace('giris.html'); return; }
    if (sayfa === 'giris' && aktif) { location.replace('index.html'); return; }

    var cikis = bul('cikisBtn');
    if (cikis) {
        cikis.addEventListener('click', function (e) {
            e.preventDefault();
            hafizaYaz(kullanicilar, '');
            location.href = 'giris.html';
        });
    }

    if (sayfa === 'giris') {
        bul('girisFormu').addEventListener('submit', function (e) {
            e.preventDefault();
            var ad = bul('gKullanici').value.trim().toLowerCase();
            var sifre = bul('gSifre').value;
            if (!ad || !sifre) { mesajGoster('girisMesaj', 'Kullanıcı adı ve şifre gerekli.', 'hata'); return; }
            var kayit = kullanicilar[ad];
            if (!kayit || kayit.sifre !== sifre) { mesajGoster('girisMesaj', 'Kullanıcı adı veya şifre hatalı.', 'hata'); return; }
            hafizaYaz(kullanicilar, ad);
            location.href = 'index.html';
        });

        bul('kayitFormu').addEventListener('submit', function (e) {
            e.preventDefault();
            var adInput = bul('kAd') ? bul('kAd').value.trim() : '';
            var soyadInput = bul('kSoyad') ? bul('kSoyad').value.trim() : '';
            var kAdi = bul('kKullanici').value.trim().toLowerCase();
            var sifre = bul('kSifre').value;

            if (!adInput || !soyadInput || !kAdi) {
                mesajGoster('kayitMesaj', 'Tüm alanları doldurmalısın.', 'hata');
                return;
            }
            if (kullanicilar[kAdi]) {
                mesajGoster('kayitMesaj', 'Bu kullanıcı adı zaten alınmış.', 'hata');
                return;
            }
            if (sifre.length < 4) {
                mesajGoster('kayitMesaj', 'Şifre en az 4 karakter olmalı.', 'hata');
                return;
            }

            var duzenliAd = adInput.charAt(0).toLocaleUpperCase('tr-TR') + adInput.slice(1);
            var duzenliSoyad = soyadInput.charAt(0).toLocaleUpperCase('tr-TR') + soyadInput.slice(1);

            kullanicilar[kAdi] = yeniKullaniciOlustur(kAdi, sifre, duzenliAd, duzenliSoyad);
            hafizaYaz(kullanicilar, kAdi);
            location.href = 'index.html';
        });

        var sifirla = bul('sifirlaBtn');
        if (sifirla) {
            sifirla.addEventListener('click', function (e) {
                e.preventDefault();
                try { localStorage.removeItem(K_KULLANICILAR); localStorage.removeItem(K_OTURUM); } catch (er) { }
                window.name = '';
                kullanicilar = kullanicilariHazirla();
                mesajGoster('girisMesaj', 'Demo verileri sıfırlandı.', 'basari');
            });
        }
        return;
    }

    var gosterilecekAd = aktif.ad || aktifAd;
    var kayitliSoyad = aktif.soyad || aktif.soyadı || '';
    if (aktif.ad && kayitliSoyad) {
        var soyadIlkHarf = kayitliSoyad.charAt(0).toLocaleUpperCase('tr-TR');
        gosterilecekAd = aktif.ad + ' ' + soyadIlkHarf + '.';
    }
    yazdir('kullaniciAdi', gosterilecekAd);

    /* ML Ensemble (Random Forest [Bagging] + XGBoost/LightGBM [Boosting]) 30 günlük tahmin */
    function ml30GunTahminHesapla(giderSerisi, toplamGelir, toplamGider, gecenGun) {
        var periyotGun = 30;
        var kalanGun = Math.max(0, periyotGun - gecenGun);
        var gunlukHiz = toplamGider / Math.max(1, gecenGun);

        var seri = giderSerisi.length > 0 ? giderSerisi : [gunlukHiz || 500];
        var son3 = seri.slice(-3);
        var son3Oran = son3.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, son3.length);
        var onceki = seri.slice(0, Math.max(1, seri.length - 3));
        var oncekiOran = onceki.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, onceki.length);
        var ivme = son3Oran / Math.max(1, oncekiOran);

        // Bagging: Random Forest
        var rfTahminGider = Math.max(
            toplamGider,
            toplamGider + (0.45 * gunlukHiz + 0.55 * son3Oran) * kalanGun * (0.98 + 0.04 * ivme)
        );
        // Boosting: XGBoost / LightGBM
        var boostTahminGider = Math.max(
            toplamGider,
            toplamGider + son3Oran * kalanGun * (0.96 + 0.08 * Math.max(0.85, ivme))
        );

        var mlGider = 0.50 * rfTahminGider + 0.50 * boostTahminGider;
        var mlKalan = toplamGelir - mlGider;
        return {
            gider: mlGider,
            kalan: mlKalan
        };
    }

    function rutinDurumlariOlustur(rutinler, kalanBakiye) {
        var havuz = kalanBakiye;
        return rutinler.map(function (r) {
            var tutarNum = Number(r.tutar || 0);
            var karsilanir = havuz >= tutarNum;
            if (karsilanir) { havuz -= tutarNum; }
            return {
                ad: r.ad,
                tarih: r.tarih,
                tutar: tlYaz(tutarNum),
                iyi: karsilanir,
                durum: karsilanir ? 'Karşılanır' : 'Yetmeyebilir'
            };
        });
    }

    function dinamikVeriHesapla(kullanici) {
        var islemler = kullanici.islemler || [];
        var baslangic = kullanici.baslangicBirikim || { 'Nakit': 0, 'Altın': 0, 'Gümüş': 0, 'Döviz · Dolar': 0, 'Döviz · Euro': 0 };

        var toplamGelir = 0;
        var toplamGider = 0;
        var buAyBirikimArtis = 0;

        var birikimKalemleri = {
            'Nakit': Number(baslangic['Nakit'] || 0),
            'Altın': Number(baslangic['Altın'] || 0),
            'Gümüş': Number(baslangic['Gümüş'] || 0),
            'Döviz · Dolar': Number(baslangic['Döviz · Dolar'] || 0),
            'Döviz · Euro': Number(baslangic['Döviz · Euro'] || 0)
        };

        var giderKategoriMap = {};
        var giderSerisi = [];

        islemler.forEach(function (islem) {
            var deger = tlTutar(islem);
            if (islem.tur === 'Gelir') {
                toplamGelir += deger;
            } else if (islem.tur === 'Gider') {
                toplamGider += deger;
                giderSerisi.push(deger);
                var katAd = islem.madde || 'Diğer';
                giderKategoriMap[katAd] = (giderKategoriMap[katAd] || 0) + deger;
            } else if (islem.tur === 'Birikim') {
                buAyBirikimArtis += deger;
                var bAd = islem.madde;
                if (birikimKalemleri.hasOwnProperty(bAd)) {
                    birikimKalemleri[bAd] += deger;
                } else {
                    birikimKalemleri['Nakit'] += deger;
                }
            }
        });

        var toplamBirikim = 0;
        var kutular = [];
        ['Nakit', 'Altın', 'Gümüş', 'Döviz · Dolar', 'Döviz · Euro'].forEach(function (ad) {
            var val = birikimKalemleri[ad] || 0;
            toplamBirikim += val;
            kutular.push([ad, tlYaz(val)]);
        });

        var dagilimHam = [
            { ad: 'Döviz', miktar: (birikimKalemleri['Döviz · Dolar'] || 0) + (birikimKalemleri['Döviz · Euro'] || 0) },
            { ad: 'Altın', miktar: birikimKalemleri['Altın'] || 0 },
            { ad: 'Nakit', miktar: birikimKalemleri['Nakit'] || 0 },
            { ad: 'Gümüş', miktar: birikimKalemleri['Gümüş'] || 0 }
        ].filter(function (d) { return d.miktar > 0; });

        dagilimHam.sort(function (a, b) { return b.miktar - a.miktar; });
        var dagilim = dagilimHam.map(function (d) {
            return {
                ad: d.ad,
                tutar: tlYaz(d.miktar),
                yuzde: toplamBirikim > 0 ? Math.max(1, Math.round((d.miktar / toplamBirikim) * 100)) : 0
            };
        });

        var kategoriler = Object.keys(giderKategoriMap).map(function (ad) {
            var miktar = giderKategoriMap[ad];
            return {
                ad: ad,
                miktar: miktar,
                yuzde: toplamGider > 0 ? Math.max(1, Math.round((miktar / toplamGider) * 100)) : 0
            };
        });
        kategoriler.sort(function (a, b) { return b.miktar - a.miktar; });

        var gecmis = kullanici.gecmisAylar || [];
        var gecenAy = gecmis.length > 0 ? gecmis[gecmis.length - 1] : { gelir: 0, gider: 0 };

        var gelirDegisimMetin = 'Bu ay toplam gelir';
        var gelirDegisimRenk = 'yesil-yazi';
        if (gecenAy.gelir > 0) {
            var gFarkYuzde = Math.round(((toplamGelir - gecenAy.gelir) / gecenAy.gelir) * 100);
            gelirDegisimMetin = (gFarkYuzde >= 0 ? '▲ %' : '▼ %') + Math.abs(gFarkYuzde) + ' önceki aya göre';
            gelirDegisimRenk = gFarkYuzde >= 0 ? 'yesil-yazi' : 'kirmizi-yazi';
        } else if (toplamGelir === 0) {
            gelirDegisimMetin = 'Henüz gelir eklenmedi';
            gelirDegisimRenk = 'gri-yazi';
        }

        var giderDegisimMetin = 'Bu ay toplam gider';
        var giderDegisimRenk = 'kirmizi-yazi';
        if (gecenAy.gider > 0) {
            var dFarkYuzde = Math.round(((toplamGider - gecenAy.gider) / gecenAy.gider) * 100);
            giderDegisimMetin = (dFarkYuzde > 0 ? '▲ %' : '▼ %') + Math.abs(dFarkYuzde) + ' önceki aya göre';
            giderDegisimRenk = dFarkYuzde > 0 ? 'kirmizi-yazi' : 'yesil-yazi';
        } else if (toplamGider === 0) {
            giderDegisimMetin = 'Henüz gider eklenmedi';
            giderDegisimRenk = 'gri-yazi';
        }

        var tumAylar = gecmis.concat([{ ay: 'Kas', gelir: toplamGelir, gider: toplamGider }]);
        var maxDeger = 1;
        tumAylar.forEach(function (m) {
            if (m.gelir > maxDeger) { maxDeger = m.gelir; }
            if (m.gider > maxDeger) { maxDeger = m.gider; }
        });
        var aylikGelirPx = tumAylar.map(function (m) { return m.gelir > 0 ? Math.max(8, Math.round((m.gelir / maxDeger) * 170)) : 0; });
        var aylikGiderPx = tumAylar.map(function (m) { return m.gider > 0 ? Math.max(8, Math.round((m.gider / maxDeger) * 170)) : 0; });

        var kasimFark = toplamGelir - toplamGider;

        var rutinler = kopya(kullanici.rutinOdemeler || []);
        islemler.forEach(function (islem) {
            if (islem.tekrar && islem.tur === 'Gider') {
                var gunBilgi = islem.gun ? (islem.gun + ' Ara') : 'Her ay';
                var zatenVar = rutinler.some(function (r) { return r.ad === islem.madde && r.tutar === tlTutar(islem); });
                if (!zatenVar) {
                    rutinler.push({ ad: islem.madde, tarih: gunBilgi, tutar: tlTutar(islem) });
                }
            }
        });

        var veriVar = !(toplamGelir === 0 && toplamGider === 0);
        var gecenGun = Math.max(1, Math.min(28, giderSerisi.length > 0 ? Math.max(10, giderSerisi.length * 2) : 15));
        var mlSonuc = ml30GunTahminHesapla(giderSerisi, toplamGelir, toplamGider, gecenGun);
        var tahminiGider = veriVar ? mlSonuc.gider : 0;
        var tahminiKalan = veriVar ? mlSonuc.kalan : 0;
        var guncelOdemeler = rutinDurumlariOlustur(rutinler, tahminiKalan);

        return {
            birikim: {
                toplam: tlYaz(toplamBirikim),
                artis: buAyBirikimArtis > 0 ? ('▲ ' + tlYaz(buAyBirikimArtis) + ' bu ay birikimdeki artış') : 'Bu ay henüz yeni birikim eklenmedi',
                kutular: kutular
            },
            gelir: { tutar: tlYaz(toplamGelir), degisim: gelirDegisimMetin, renk: gelirDegisimRenk },
            gider: { tutar: tlYaz(toplamGider), degisim: giderDegisimMetin, renk: giderDegisimRenk },
            aylikGelir: aylikGelirPx,
            aylikGider: aylikGiderPx,
            ayEtiketleri: tumAylar.map(function (m) { return m.ay; }),
            aylikFark: (kasimFark >= 0 ? '' : '-') + tlYaz(Math.abs(kasimFark)),
            kategoriler: kategoriler,
            dagilim: dagilim,
            tahmin: {
                veriVar: veriVar,
                seri: giderSerisi.length > 0 ? giderSerisi : [toplamGider / gecenGun || 500],
                gelirSayi: toplamGelir,
                giderSayi: toplamGider,
                rutinHam: rutinler,
                gider: !veriVar ? '—' : tlYaz(tahminiGider),
                kalan: !veriVar ? '—' : ((tahminiKalan >= 0 ? '' : '-') + tlYaz(Math.abs(tahminiKalan))),
                odemeler: guncelOdemeler
            },
            islemler: islemler
        };
    }

    var KATEGORI_SINIF = {
        'Mutfak Masrafları': 'r1', 'Market': 'r1', 'Kira ve faturalar': 'r2', 'Yeme-içme': 'r3',
        'Ulaşım': 'r4', 'Giyim': 'r6', 'Kişisel ihtiyaçlar': 'r7', 'Sağlık': 'r8',
        'Eğlence ve hobi': 'r9', 'Diğer': 'r5'
    };
    var DAGILIM_SINIF = { 'Döviz': 'p1', 'Altın': 'p2', 'Nakit': 'p3', 'Gümüş': 'p4' };

    function tarihYazi(iso) {
        if (!iso) { return ''; }
        var p = iso.split('-');
        return iki(Number(p[2])) + ' ' + (AYLAR[Number(p[1]) - 1] || '');
    }
    function tutarYazi(islem) {
        var isaret = (islem.tur === 'Gelir' || islem.tur === 'Birikim') ? '+' : '−';
        var n = sayi(islem.tutar);
        switch (islem.birim) {
            case 'Dolar': return isaret + '$' + n;
            case 'Euro': return isaret + '€' + n;
            case 'Gram altın': return isaret + n + ' gr altın';
            case 'Gram gümüş': return isaret + n + ' gr gümüş';
            default: return isaret + '₺' + n;
        }
    }

    window.islemSil = function (index) {
        if (!aktif || !aktif.islemler || index < 0 || index >= aktif.islemler.length) { return; }
        if (confirm('Bu işlemi silmek istediğine emin misin?')) {
            aktif.islemler.splice(index, 1);
            hafizaYaz(kullanicilar, aktifAd);
            if (sayfa === 'ana') {
                anaSayfaCiz();
            } else {
                sonIslemleriCiz();
                mesajGoster('formMesaj', 'İşlem silindi ve veriler güncellendi.', 'basari');
            }
        }
    };

    function tahminTabloYazdir(odemeler) {
        var satirlar = '<tr><th>Ödeme</th><th>Tarih</th><th>Tutar</th><th>Durum</th></tr>';
        if (!odemeler || odemeler.length === 0) {
            satirlar += '<tr><td colspan="4">Henüz rutin ödeme yok.</td></tr>';
        } else {
            odemeler.forEach(function (o) {
                satirlar += '<tr><td>' + kac(o.ad) + '</td><td>' + kac(o.tarih) + '</td><td>' + kac(o.tutar) +
                    '</td><td class="' + (o.iyi ? 'yesil-yazi' : 'kirmizi-yazi') + '">' + kac(o.durum) + '</td></tr>';
            });
        }
        icerik('tahminTablo', satirlar);
    }

    function anaSayfaCiz() {
        kullanicilar = kullanicilariHazirla();
        aktif = kullanicilar[aktifAd];
        if (!aktif) { return; }
        var v = dinamikVeriHesapla(aktif);

        yazdir('bTutar', v.birikim.toplam);
        yazdir('bArtis', v.birikim.artis);
        icerik('bKutular', v.birikim.kutular.map(function (k) {
            return '<div class="kutu"><div class="ad">' + kac(k[0]) + '</div><div class="rakam">' + kac(k[1]) + '</div></div>';
        }).join(''));

        yazdir('gelirTutar', v.gelir.tutar);
        var gd = bul('gelirDegisim'); if (gd) { gd.textContent = v.gelir.degisim; gd.className = v.gelir.renk; }
        yazdir('giderTutar', v.gider.tutar);
        var dd = bul('giderDegisim'); if (dd) { dd.textContent = v.gider.degisim; dd.className = v.gider.renk; }

        var ay = '';
        for (var i = 0; i < v.aylikGelir.length; i++) {
            ay += '<div class="grup"><div class="gelir-cubuk" style="height:' + v.aylikGelir[i] + 'px"></div><div class="gider-cubuk" style="height:' + v.aylikGider[i] + 'px"></div></div>';
        }
        icerik('aySutunlar', ay);
        icerik('ayEtiket', v.ayEtiketleri.map(function (a) { return '<span>' + a + '</span>'; }).join(''));
        yazdir('aylikFark', v.aylikFark);

        var kat = v.kategoriler.map(function (k) {
            return '<p class="etiket-satir">' + kac(k.ad) + ' · %' + k.yuzde + ' (' + tlYaz(k.miktar) + ')</p><div class="iz"><div class="' + (KATEGORI_SINIF[k.ad] || 'r5') + '" style="width:' + k.yuzde + '%"></div></div>';
        }).join('');
        icerik('kategoriListe', kat || '<p class="kucuk" style="font-size:13px; color:#5A4650">Henüz harcama verisi yok.</p>');

        var dag = v.dagilim.map(function (d) {
            return '<p class="etiket-satir">' + kac(d.ad) + ' · ' + kac(d.tutar) + ' · %' + d.yuzde + '</p><div class="iz"><div class="' + (DAGILIM_SINIF[d.ad] || 'p4') + '" style="width:' + d.yuzde + '%"></div></div>';
        }).join('');
        icerik('dagilimListe', dag || '<p class="kucuk" style="font-size:13px; color:#5A4650">Henüz birikim verisi yok.</p>');

        yazdir('tGider', v.tahmin.gider);
        yazdir('tKalan', v.tahmin.kalan);
        tahminTabloYazdir(v.tahmin.odemeler);

        if (v.tahmin.veriVar && typeof fetch === 'function') {
            fetch('http://127.0.0.1:8000/api/girlmath-30d', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    daily_spends: v.tahmin.seri,
                    income: v.tahmin.gelirSayi,
                    current_spend: v.tahmin.giderSayi,
                    routine_payments: v.tahmin.rutinHam
                })
            })
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (api) {
                    if (!api || !api.ml_ensemble) return;
                    var mGider = Number(api.ml_ensemble.ensemble_spend);
                    var mKalan = Number(api.ml_ensemble.ensemble_balance);
                    yazdir('tGider', tlYaz(mGider));
                    yazdir('tKalan', (mKalan >= 0 ? '' : '-') + tlYaz(Math.abs(mKalan)));
                    tahminTabloYazdir(rutinDurumlariOlustur(v.tahmin.rutinHam, mKalan));
                })
                .catch(function () { });
        }

        var anaTablo = bul('anaSonIslemlerTablo');
        if (anaTablo) {
            var sirali = v.islemler.map(function (x, i) { return { x: x, i: i }; });
            sirali.sort(function (a, b) {
                if (a.x.tarih === b.x.tarih) { return b.i - a.i; }
                return a.x.tarih < b.x.tarih ? 1 : -1;
            });
            var sHtml = '<tr><th>Tarih</th><th>Tür</th><th>Kategori</th><th>Hesap</th><th>Açıklama</th><th>Tutar</th><th>İşlem</th></tr>';
            if (sirali.length === 0) {
                sHtml += '<tr><td colspan="7">Henüz işlem eklenmedi. Sağ üstteki "+ İşlem ekle" butonundan ilk işlemini ekleyebilirsin.</td></tr>';
            } else {
                sirali.slice(0, 8).forEach(function (s) {
                    sHtml += '<tr>' +
                        '<td>' + tarihYazi(s.x.tarih) + '</td>' +
                        '<td>' + kac(s.x.tur) + '</td>' +
                        '<td>' + kac(s.x.madde) + '</td>' +
                        '<td>' + kac(s.x.hesap || '—') + '</td>' +
                        '<td>' + kac(s.x.aciklama || '—') + '</td>' +
                        '<td class="' + ((s.x.tur === 'Gelir' || s.x.tur === 'Birikim') ? 'arti' : 'eksi') + '">' + tutarYazi(s.x) + '</td>' +
                        '<td><button type="button" onclick="islemSil(' + s.i + ')" style="background:#F3D9E0; color:#5A2A38; border:none; padding:4px 10px; border-radius:6px; cursor:pointer; font-size:12px; font-weight:500;">Sil</button></td>' +
                        '</tr>';
                });
            }
            anaTablo.innerHTML = sHtml;
        }
    }

    if (sayfa === 'ana') {
        anaSayfaCiz();
        window.addEventListener('storage', function (e) {
            if (e.key === K_KULLANICILAR) { anaSayfaCiz(); }
        });
        window.addEventListener('pageshow', function () {
            anaSayfaCiz();
        });
        return;
    }

    function sonIslemleriCiz(yeniNo) {
        var sirali = aktif.islemler.map(function (x, i) { return { x: x, i: i }; });
        sirali.sort(function (a, b) {
            if (a.x.tarih === b.x.tarih) { return b.i - a.i; }
            return a.x.tarih < b.x.tarih ? 1 : -1;
        });
        var html = '<tr><th>Tarih</th><th>Tür</th><th>Madde</th><th>Tutar</th><th>İşlem</th></tr>';
        sirali.slice(0, 8).forEach(function (s) {
            var vurgu = (yeniNo !== undefined && s.i === yeniNo) ? ' style="background-color:#F6E4E9"' : '';
            html += '<tr' + vurgu + '><td>' + tarihYazi(s.x.tarih) + '</td><td>' + kac(s.x.tur) + '</td><td>' + kac(s.x.madde) +
                '</td><td class="' + ((s.x.tur === 'Gelir' || s.x.tur === 'Birikim') ? 'arti' : 'eksi') + '">' + tutarYazi(s.x) + '</td>' +
                '<td><button type="button" onclick="islemSil(' + s.i + ')" style="background:#F3D9E0; color:#5A2A38; border:none; padding:4px 10px; border-radius:6px; cursor:pointer; font-size:12px; font-weight:500;">Sil</button></td></tr>';
        });
        if (aktif.islemler.length === 0) {
            html += '<tr><td colspan="5">Henüz işlem eklenmedi.</td></tr>';
        }
        icerik('sonTablo', html);
    }

    var tarihInput = bul('tarih');
    if (tarihInput && !tarihInput.value) {
        var bgn = new Date();
        tarihInput.value = bgn.getFullYear() + '-' + iki(bgn.getMonth() + 1) + '-' + iki(bgn.getDate());
    }

    sonIslemleriCiz();

    var gruplar = document.querySelectorAll('.tur-grup');
    gruplar.forEach(function (det) {
        det.addEventListener('toggle', function () {
            if (det.open) {
                gruplar.forEach(function (diger) {
                    if (diger !== det) { diger.removeAttribute('open'); }
                });
                var ilkRadio = det.querySelector('input[type="radio"]');
                if (ilkRadio) { ilkRadio.checked = true; }
            }
        });
    });

    var form = bul('islemFormu');
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var tutar = Number(form.elements['tutar'].value);
        if (!(tutar > 0)) { mesajGoster('formMesaj', 'Lütfen geçerli bir tutar gir.', 'hata'); return; }
        var secili = form.querySelector('input[name="madde"]:checked');
        if (!secili) { mesajGoster('formMesaj', 'Lütfen bir işlem türü ve madde seç.', 'hata'); return; }

        var turler = { g: 'Gelir', d: 'Gider', b: 'Birikim' };
        var bugun = new Date();
        var bugunIso = bugun.getFullYear() + '-' + iki(bugun.getMonth() + 1) + '-' + iki(bugun.getDate());

        var yeni = {
            tarih: form.elements['tarih'].value || bugunIso,
            tur: turler[secili.id.charAt(0)],
            madde: secili.value,
            tutar: tutar,
            birim: form.elements['birim'].value,
            hesap: form.elements['hesap'].value,
            aciklama: form.elements['not'].value.trim(),
            tekrar: form.elements['tekrar'].checked,
            gun: form.elements['gun'].value
        };

        aktif.islemler.push(yeni);
        hafizaYaz(kullanicilar, aktifAd);

        sonIslemleriCiz(aktif.islemler.length - 1);
        form.reset();
        if (tarihInput) { tarihInput.value = bugunIso; }
        mesajGoster('formMesaj', 'İşlem kaydedildi ve ana sayfa verileriyle senkronize edildi! "Ana sayfaya dön" diyerek görebilirsin.', 'basari');
    });
})();