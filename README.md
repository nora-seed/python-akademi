# Python Akademi

Sıfırdan ileri seviyeye, tamamen Türkçe ve tarayıcıda çalışan Python eğitim uygulaması.

**60 ders · 12 modül · gerçek CPython (Pyodide) · final sınavı · yazdırılabilir sertifika · offline PWA**

## Özellikler

- 🐍 **Gerçek Python:** Kodlar Skulpt gibi bir taklit değil, Web Worker içinde çalışan CPython (Pyodide) ile yürütülür.
- 📚 **60 ders, 12 modül:** Başlangıç, orta ve ileri seviye; her ders anlatım, çalıştırılabilir örnekler, testli görev ve quiz içerir.
- ✅ **Otomatik testler:** Görev çözümleri Python `assert` bloklarıyla ve beklenen çıktıyla doğrulanır.
- 🎯 **Final sınavı:** Tüm modüllerden karışık 25 soru, 30 dakika, %70 geçme notu. Derslerin %80’i tamamlanınca açılır.
- 🏅 **Sertifika:** Adını yaz, tarayıcıda oluştur ve yazdır / PDF olarak kaydet.
- 📈 **İlerleme takibi:** XP, seviye, günlük seri, rozetler; tümü `localStorage`’da saklanır.
- 📱 **PWA:** Ana ekrana kurulabilir, offline çalışır. İlk Python çalıştırmasından sonra Pyodide da önbelleğe alınır.
- 🎨 **Modern arayüz:** Python mavisi/sarısı, koyu ve açık tema, mobil öncelikli tasarım.

## Teknolojiler

| Katman | Tercih |
| --- | --- |
| Arayüz | Vanilla HTML/CSS/JS (build adımı yok, ES modülleri) |
| Python | [Pyodide](https://pyodide.org/) 314.0.8 (CPython 3.14), yedek 0.29.5 |
| Editör | [CodeJar](https://github.com/antonmedv/codejar) + [Prism](https://prismjs.com/) (yerel) |
| Dağıtım | GitHub Pages (statik) |
| Depolama | `localStorage` (`pyakademi.v1`) |

## Proje yapısı

```
python-akademi/
├── index.html              # Ana sayfa, modül listesi, istatistikler
├── ders.html               # Ders görüntüleyici (?id=m01-l01)
├── playground.html         # Serbest Python editörü
├── sinav.html              # Final sınavı
├── sertifika.html          # Sertifika
├── offline.html            # Çevrimdışı yedek sayfa
├── 404.html
├── manifest.webmanifest
├── service-worker.js
├── css/styles.css
├── js/
│   ├── app.js              # Ortak header/nav/ayarlar/SW kaydı
│   ├── home.js             # Ana sayfa mantığı
│   ├── lesson.js           # Ders, görev ve quiz akışı
│   ├── playground.js
│   ├── exam.js
│   ├── certificate.js
│   ├── editor.js           # CodeJar + Prism sarmalayıcı
│   ├── runner.js           # Pyodide worker yaşam döngüsü
│   ├── pyodide-worker.js   # Python çalıştırma (Web Worker)
│   ├── progress.js         # XP / seri / sınav / sertifika durumu
│   ├── utils.js
│   └── data/               # 12 modül, 60 ders (m01.js … m12.js)
├── vendor/                 # CodeJar, Prism (yerel kopya)
├── icons/                  # Üretilmiş PWA ikonları
└── scripts/
    ├── verify-content.mjs  # İçerik + Python doğrulama
    └── gen_icons.mjs       # Bağımlılıksız PNG ikon üretici
```

## Yerel geliştirme

```bash
# Statik sunucu (service worker ve ES modülleri için HTTP gerekir)
python3 -m http.server 8080
# veya
npm run serve
```

Ardından <http://localhost:8080> adresini aç.

> Not: `file://` üzerinden açmak ES modülleri ve service worker nedeniyle çalışmaz.

### İçeriği doğrula

```bash
npm run verify
```

Bu komut tüm dersleri şema açısından kontrol eder, örnek kodları ve görev çözümlerini yerel `python3` ile çalıştırır, beklenen çıktıları karşılaştırır. Gereksinim: Python 3.10+.

### İkonları yeniden üret

```bash
npm run icons
```

## GitHub Pages’e dağıtım

1. Depoyu `main` dalına gönder.
2. **Settings → Pages → Build and deployment** bölümünde **Deploy from a branch**, `main` ve `/ (root)` seç.
3. `.nojekyll` dosyası sayesinde Jekyll işleme atlanır.
4. Yayın adresi: `https://<kullanıcı>.github.io/python-akademi/`

Tüm yollar göreli (`./`) olduğu için proje alt dizininde sorunsuz çalışır.

## İçerik doğrulama durumu

`npm run verify` → **72 kontrol, 0 hata** (12 modül + 60 ders; örnekler, çözümler ve testler).

## Notlar ve sınırlar

- Pyodide tarayıcıda çalıştığı için `threading`, `multiprocessing`, `asyncio.run`, gerçek ağ istekleri ve `pip install` gibi bazı konular anlatım/örnek düzeyinde kalır; çalıştırılabilir işaretlenmez.
- Sertifika istemci tarafında üretilir; doğrulama kodu semboliktir, merkezi bir doğrulama servisi yoktur.
- İlerleme cihaza özeldir. Ayarlar → **Yedeği indir** ile JSON olarak taşıyabilirsin.

## Lisans

MIT
