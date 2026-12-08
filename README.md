# GirlMath

Kişisel Finans Takip Sistemi

# Projenin Amacı
Ürünün öncelikli amacı kolay kullanımdır böylelikle geniş bir kitleyi hedefler. Gelir-gider takibi ve bütçe kontrolü için geliştirdiğim bir web uygulaması, rutin ödemeleri ve aylık harcamaları dikkate alarak makine öğrenmesi ile 30 günlük harcama tahmini sunar. 


## Makine Öğrenmesi
Random Forrest ve LightGBM birlikte kullandım (ensemble) verilerdeki doğruluk oranını bu 2 modelden %50-%50 alıp ortlamasını kullanarak sağladım, Gemini'ın ürettiği sentetik verilerin %80'nini öğrenim %20'sini test verisi olarak kullandım ve böylelikle ay sonunda kalacak bütçeyi (T. Ay sonu Gider - T. Kalan Bakiye) tahmin ettik. Test verilerindeki MAE: %77


## Kullanılan Teknolojiler
HTML, CSS, JavaScript, Python


## Çalıştırma  
Önce gerekli kütüphaneleri kurmak için şunu çalıştırın:

```bash
pip install fastapi uvicorn pydantic numpy pandas scikit-learn lightgbm

*(Komutu IDE'nin terminalinden veya PowerShell/CMD üzerinden `app.py` dosyasının olduğu klasörde çalıştırabilirsiniz.)*
```
uvicorn app:app --reload


## Ekran Görüntüleri
<img width="1856" height="997" alt="image" src="https://github.com/user-attachments/assets/101cd1e6-b6fa-4c63-8612-5e48a8b93d3c" />
<img width="1854" height="991" alt="image" src="https://github.com/user-attachments/assets/a01805c6-3cb3-499a-be55-9835d7f3c512" />
<img width="1856" height="992" alt="image" src="https://github.com/user-attachments/assets/f4c1d1f8-98c2-4450-a920-9c638483f301" />
<img width="1857" height="993" alt="image" src="https://github.com/user-attachments/assets/2909fcb3-4771-4292-9622-ffc32176186a" />
<img width="1851" height="984" alt="image" src="https://github.com/user-attachments/assets/924aa573-41f5-4a32-9c18-3963d809dc0d" />

## Geliştirme Süreci
HTML ve CSS kodlarını kendim yazdım. Python ve JavaScript kodlarının bir kısmını kendim yazdım; hata düzeltme ve ek özellikler için yapay zekâdan (Claude) destek aldım. Eklenen kodları inceleyip test ettim.
