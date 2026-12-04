import { p, code, tip, warn, info, list, table, task, q } from './helpers.js';

export default {
  id: 'm08',
  level: 'orta',
  title: 'Hatalar ve Dosyalar',
  icon: '🛡️',
  description: 'try/except ile hataları yakala, kendi istisnalarını yaz, dosyaları güvenle oku ve yaz.',
  lessons: [
    {
      id: 'm08-l01',
      title: 'try / except / else / finally',
      minutes: 8,
      goal: 'Hataları yakalayıp programın kontrollü devam etmesini sağla.',
      sections: [
        p('Çalışma zamanı hataları programı durdurabilir. <code>try/except</code> ile hatayı yakalayıp alternatif bir yol izleyebilirsin.'),
        code(`try:\n    sayi = int("abc")\nexcept ValueError:\n    print("Geçersiz sayı!")\n\nprint("Program devam ediyor.")`, { caption: 'Hata yakalama' }),
        p('<code>else</code>, try bloğu hata vermeden biterse; <code>finally</code>, her durumda çalışır.'),
        code(`try:\n    sonuc = 10 / 2\nexcept ZeroDivisionError:\n    print("Sıfıra bölünemez")\nelse:\n    print("Sonuç:", sonuc)\nfinally:\n    print("İşlem bitti")`, { caption: 'else / finally' }),
        warn('Çok geniş <code>except Exception</code> kullanmak hataları gizleyebilir. Mümkünse belirli hata tiplerini yakala.'),
        tip('Hata mesajını görmek için <code>except ValueError as e:</code> yazıp <code>print(e)</code> kullanabilirsin.'),
      ],
      task: task(
        '<code>guvenli_bol(a, b)</code> fonksiyonu b sıfırsa <code>None</code>, değilse bölüm sonucunu döndürsün. ZeroDivisionError’ı yakala.',
        'def guvenli_bol(a, b):\n    pass\n',
        [
          'assert guvenli_bol(10, 2) == 5.0',
          'assert guvenli_bol(5, 0) is None',
          'assert guvenli_bol(9, 3) == 3.0',
        ],
        'def guvenli_bol(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None',
        'try içinde a / b döndür; except ZeroDivisionError bloğunda None döndür.',
      ),
      quiz: [
        q('Hangi blok hata oluşursa çalışır?', ['try', 'except', 'else', 'finally'], 1, 'except, yakalanan hata durumunda çalışır.'),
        q('finally bloğu ne zaman çalışır?', ['Sadece hata varsa', 'Sadece hata yoksa', 'Her durumda', 'Hiçbir zaman'], 2, 'finally her koşulda çalışır.'),
        q('Sıfıra bölmede hangi hata oluşur?', ['ValueError', 'TypeError', 'ZeroDivisionError', 'KeyError'], 2, 'Sıfıra bölme ZeroDivisionError üretir.'),
      ],
    },
    {
      id: 'm08-l02',
      title: 'Hata Türlerini Tanıma',
      minutes: 8,
      goal: 'ValueError, TypeError, IndexError, KeyError gibi yaygın hataları ayırt et.',
      sections: [
        p('Hata mesajını okumak, sorunu bulmanın en hızlı yoludur. Yaygın hata türleri:'),
        table(
          ['Hata', 'Tipik neden'],
          [
            ['ValueError', 'Doğru tip ama geçersiz değer: int("abc")'],
            ['TypeError', 'Yanlış tip: "2" + 2'],
            ['IndexError', 'Liste indeksi aralık dışında'],
            ['KeyError', 'Sözlükte olmayan anahtar'],
            ['ZeroDivisionError', 'Sıfıra bölme'],
            ['FileNotFoundError', 'Dosya bulunamadı'],
            ['AttributeError', 'Nesnede olmayan özellik/metot'],
          ],
        ),
        code(`try:\n    int("abc")\nexcept ValueError as e:\n    print("ValueError:", e)\n\ntry:\n    [1, 2][5]\nexcept IndexError as e:\n    print("IndexError:", e)`, { caption: 'Hata türlerini yakalama' }),
        info('Hata mesajındaki son satır genellikle hatanın türünü ve açıklamasını verir.'),
      ],
      task: task(
        'Üç ayrı try/except bloğu yaz: <code>int("abc")</code> → ValueError, <code>[1][5]</code> → IndexError, <code>{"a": 1}["b"]</code> → KeyError. Yakalanan hata adlarını sırayla <code>hatalar</code> listesine ekle.',
        'hatalar = []\n\n# üç try/except bloğu\n',
        [
          'assert hatalar == ["ValueError", "IndexError", "KeyError"]',
        ],
        'hatalar = []\n\ntry:\n    int("abc")\nexcept ValueError:\n    hatalar.append("ValueError")\n\ntry:\n    [1][5]\nexcept IndexError:\n    hatalar.append("IndexError")\n\ntry:\n    {"a": 1}["b"]\nexcept KeyError:\n    hatalar.append("KeyError")',
        'Her hata için ayrı try/except kullan ve doğru hata sınıfını yakala.',
      ),
      quiz: [
        q('"2" + 2 hangi hatayı verir?', ['ValueError', 'TypeError', 'IndexError', 'KeyError'], 1, 'str ile int toplanamaz; TypeError oluşur.'),
        q('Sözlükte olmayan anahtar hangi hatayı verir?', ['IndexError', 'KeyError', 'ValueError', 'NameError'], 1, 'Sözlük anahtarı yoksa KeyError oluşur.'),
        q('Liste indeksi aralık dışındaysa hangi hata oluşur?', ['IndexError', 'KeyError', 'TypeError', 'ValueError'], 0, 'Liste indeksleme aralık dışıysa IndexError verir.'),
      ],
    },
    {
      id: 'm08-l03',
      title: 'Kendi Exception Sınıfın',
      minutes: 8,
      goal: 'Uygulamaya özel hata sınıfları tanımlayıp anlamlı hatalar üret.',
      sections: [
        p('Python’daki tüm hatalar <code>Exception</code> sınıfından türer. Kendi hata sınıfını tanımlayarak uygulamana özel durumları ifade edebilirsin.'),
        code(`class YasHatasi(Exception):\n    """Geçersiz yaş durumunda fırlatılır."""\n    pass\n\ndef kayit_ol(yas):\n    if yas < 18:\n        raise YasHatasi("18 yaşından küçükler kayıt olamaz.")\n    return "Kayıt başarılı"\n\ntry:\n    kayit_ol(16)\nexcept YasHatasi as e:\n    print("Hata:", e)`, { caption: 'Özel exception' }),
        p('<code>raise</code> ile hata fırlatılır. Hata mesajı, sorunun ne olduğunu açıkça anlatmalıdır.'),
        tip('Özel hata sınıflarını <code>Exception</code> veya daha spesifik bir hata sınıfından türet.'),
        warn('Hata fırlatmak, programı çökertmek değildir; çağıran tarafın hatayı ele almasını sağlar.'),
      ],
      task: task(
        '<code>NegatifHata</code> adında bir exception sınıfı tanımla. <code>kontrol(sayi)</code> fonksiyonu negatif sayıda bu hatayı fırlatsın, aksi halde sayının karesini döndürsün.',
        'class NegatifHata(Exception):\n    pass\n\ndef kontrol(sayi):\n    pass\n',
        [
          'assert kontrol(5) == 25',
          'yakalandi = False\ntry:\n    kontrol(-1)\nexcept NegatifHata:\n    yakalandi = True\nassert yakalandi is True',
        ],
        'class NegatifHata(Exception):\n    pass\n\ndef kontrol(sayi):\n    if sayi < 0:\n        raise NegatifHata("Negatif sayı kabul edilmez.")\n    return sayi * sayi',
        'Fonksiyonda sayi < 0 kontrolü yap ve raise NegatifHata(...) kullan.',
      ),
      quiz: [
        q('Kendi hata sınıfı hangi sınıftan türetilmelidir?', ['object', 'Exception', 'str', 'Error'], 1, 'Hata sınıfları Exception’dan türetilir.'),
        q('Hata fırlatmak için hangi anahtar kelime kullanılır?', ['throw', 'raise', 'error', 'catch'], 1, 'Python’da raise kullanılır.'),
        q('Özel hata sınıfı ne sağlar?', [
          'Programı hızlandırır',
          'Uygulamaya özel hataları ayırt etmeyi',
          'Dosya siler',
          'Değişken oluşturur',
        ], 1, 'Anlamlı ve yakalanabilir özel hata tipleri tanımlamayı sağlar.'),
      ],
    },
    {
      id: 'm08-l04',
      title: 'Dosya Okuma ve Yazma',
      minutes: 9,
      goal: 'open() ve with kullanarak dosyaları güvenle oku, yaz ve ekle.',
      sections: [
        p('Dosya açmak için <code>open(dosya, mod, encoding=...)</code> kullanılır. <code>with</code> bloğu dosyanın otomatik kapanmasını sağlar.'),
        table(
          ['Mod', 'Anlamı'],
          [
            ['"r"', 'Okuma (varsayılan)'],
            ['"w"', 'Yazma (dosyayı sıfırlar)'],
            ['"a"', 'Sonuna ekleme'],
            ['"x"', 'Yeni dosya oluşturma (varsa hata)'],
            ['"b"', 'Binary mod'],
          ],
        ),
        code(`with open("notlar.txt", "w", encoding="utf-8") as dosya:\n    dosya.write("Merhaba\\n")\n    dosya.write("Dünya\\n")\n\nwith open("notlar.txt", encoding="utf-8") as dosya:\n    icerik = dosya.read()\n\nprint(icerik)`, { caption: 'Dosya yazma ve okuma' }),
        p('Satır satır okumak için dosya üzerinde dönebilirsin:'),
        code(`with open("satirlar.txt", "w", encoding="utf-8") as dosya:\n    dosya.write("bir\\niki\\n")\n\nwith open("satirlar.txt", encoding="utf-8") as dosya:\n    for satir in dosya:\n        print(satir.strip())`, { caption: 'Satır satır okuma' }),
        warn('"w" modu mevcut dosyanın içeriğini siler. Ekleme yapmak için "a" kullan.'),
      ],
      task: task(
        '<code>deneme.txt</code> dosyasına “merhaba” yaz; tekrar açıp <code>icerik</code> değişkenine oku; sonra “ dünya” ekle ve son halini <code>son</code> değişkenine oku.',
        'with open("deneme.txt", "w", encoding="utf-8") as f:\n    f.write("merhaba")\n\n# oku, ekle, tekrar oku\n',
        [
          'assert icerik == "merhaba"',
          'assert son == "merhaba dünya"',
        ],
        'with open("deneme.txt", "w", encoding="utf-8") as f:\n    f.write("merhaba")\n\nwith open("deneme.txt", encoding="utf-8") as f:\n    icerik = f.read()\n\nwith open("deneme.txt", "a", encoding="utf-8") as f:\n    f.write(" dünya")\n\nwith open("deneme.txt", encoding="utf-8") as f:\n    son = f.read()',
        'Yazmak için "w", eklemek için "a", okumak için mod vermeden open kullan.',
      ),
      quiz: [
        q('Dosya içeriğini tamamen silip yeniden yazmak için hangi mod kullanılır?', ['"r"', '"a"', '"w"', '"x"'], 2, '"w" dosyayı sıfırlayarak yazar.'),
        q('Dosyanın sonuna ekleme yapmak için hangi mod kullanılır?', ['"r"', '"a"', '"w"', '"b"'], 1, '"a" append modudur.'),
        q('with open(...) kullanmanın avantajı nedir?', [
          'Dosyayı otomatik kapatır',
          'Dosyayı siler',
          'İnternetten indirir',
          'Şifreler',
        ], 0, 'with bloğu bitince dosya otomatik kapanır.'),
      ],
    },
    {
      id: 'm08-l05',
      title: 'Mini Proje: Günlük (Log) Uygulaması',
      minutes: 10,
      goal: 'Dosya işlemleri ve hata yönetimini birleştirerek basit bir günlük yaz.',
      sections: [
        p('Bir metin dosyasına zaman damgalı kayıt ekleyen küçük bir günlük uygulaması yazalım.'),
        code(`from datetime import datetime\n\ndef log_ekle(dosya, mesaj):\n    with open(dosya, "a", encoding="utf-8") as f:\n        f.write(f"{datetime.now():%Y-%m-%d %H:%M} - {mesaj}\\n")\n\ndef log_oku(dosya):\n    try:\n        with open(dosya, encoding="utf-8") as f:\n            return [satir.strip() for satir in f]\n    except FileNotFoundError:\n        return []\n\nlog_ekle("gunluk.txt", "Uygulama başladı")\nprint(log_oku("gunluk.txt"))`, { caption: 'Basit log uygulaması' }),
        p('<code>datetime.now():%Y-%m-%d %H:%M</code> biçimi, tarih ve saati okunaklı yazar. <code>FileNotFoundError</code> yakalanarak dosya yoksa boş liste döndürülür.'),
        tip('Log dosyalarını çok büyütmemek için döndürme (rotation) veya tarih bazlı dosyalar kullanılabilir.'),
      ],
      task: task(
        '<code>log_ekle(dosya, mesaj)</code> ve <code>log_oku(dosya)</code> fonksiyonlarını yaz. “ilk” ve “ikinci” mesajlarını ekle; <code>kayitlar</code> değişkenine oku.',
        'def log_ekle(dosya, mesaj):\n    pass\n\ndef log_oku(dosya):\n    pass\n\nopen("gunluk.txt", "w").close()\nlog_ekle("gunluk.txt", "ilk")\nlog_ekle("gunluk.txt", "ikinci")\nkayitlar = log_oku("gunluk.txt")\n',
        [
          'assert kayitlar == ["ilk", "ikinci"]',
        ],
        'def log_ekle(dosya, mesaj):\n    with open(dosya, "a", encoding="utf-8") as f:\n        f.write(mesaj + "\\n")\n\ndef log_oku(dosya):\n    try:\n        with open(dosya, encoding="utf-8") as f:\n            return [satir.strip() for satir in f]\n    except FileNotFoundError:\n        return []\n\nopen("gunluk.txt", "w").close()\nlog_ekle("gunluk.txt", "ilk")\nlog_ekle("gunluk.txt", "ikinci")\nkayitlar = log_oku("gunluk.txt")',
        'log_ekle "a" modunda yazsın; log_oku satırları strip() ile listeye çevirsin ve dosya yoksa boş liste döndürsün.',
      ),
      quiz: [
        q('Dosya yoksa log_oku ne döndürmeli?', ['Hata', 'Boş liste', 'None', '0'], 1, 'FileNotFoundError yakalanıp boş liste döndürülür.'),
        q('"a" modu ne yapar?', ['Dosyayı siler', 'Sonuna ekler', 'Sadece okur', 'Yeni dosya oluşturur'], 1, '"a" append modudur.'),
        q('Log satırlarını temizlemek için hangi metot kullanılır?', ['strip()', 'upper()', 'split()', 'join()'], 0, 'strip() baştaki/sondaki boşlukları ve satır sonunu temizler.'),
      ],
    },
  ],
};
