import { p, code, tip, warn, info, list, table, task, q } from './helpers.js';

export default {
  id: 'm11',
  level: 'ileri',
  title: 'Eşzamanlılık ve Web',
  icon: '🌐',
  description: 'threading, asyncio, HTTP API’leri ve SQLite ile gerçek dünya uygulamalarına adım at.',
  lessons: [
    {
      id: 'm11-l01',
      title: 'threading ve GIL',
      minutes: 9,
      goal: 'Thread kavramını, paralel işleri ve GIL’in etkisini öğren.',
      sections: [
        p('Thread (iş parçacığı), aynı program içinde birden fazla işin eşzamanlı yürütülmesini sağlar. I/O bekleyen işlerde (ağ, dosya) faydalıdır.'),
        code(`import threading\n\ndef kare(x, sonuclar):\n    sonuclar.append(x * x)\n\nsonuclar = []\nthreads = [threading.Thread(target=kare, args=(i, sonuclar)) for i in range(3)]\nfor t in threads:\n    t.start()\nfor t in threads:\n    t.join()\n\nprint(sorted(sonuclar))`, { runnable: false, caption: 'threading (terminal/sunucu)' }),
        p('CPython’da <strong>GIL</strong> (Global Interpreter Lock), aynı anda yalnızca bir thread’in Python bytecode çalıştırmasına izin verir. Bu yüzden CPU ağırlıklı işlerde thread’ler gerçek paralellik sağlamaz; I/O ağırlıklı işlerde sağlar.'),
        table(
          ['İş türü', 'Uygun araç'],
          [
            ['Ağ/dosya bekleme', 'threading veya asyncio'],
            ['CPU ağırlıklı', 'multiprocessing'],
            ['Çok sayıda bağlantı', 'asyncio'],
          ],
        ),
        info('Pyodide tarayıcıda çalıştığı için thread desteği sınırlıdır; gerçek çoklu işlem için sunucu tarafı Python gerekir.'),
        warn('Bu dersteki <code>threading</code> örneği tarayıcıda çalıştırılamaz: Pyodide WebAssembly tek iş parçacığında çalışır ve yeni thread başlatamaz. Aşağıdaki görev aynı mantığı sıralı olarak uygular.'),
      ],
      task: task(
        '<code>kare(x)</code> fonksiyonunu <code>[1, 2, 3, 4]</code> listesine <code>map</code> ile uygula; sonuçları <code>sonuclar</code> listesine al. (Tarayıcıda thread yerine sıralı işlem kullanıyoruz.)',
        'def kare(x):\n    return x * x\n\n# map ile sonuclar listesini oluştur\n',
        [
          'assert sonuclar == [1, 4, 9, 16]',
          'assert all(isinstance(x, int) for x in sonuclar)',
        ],
        'def kare(x):\n    return x * x\n\nsonuclar = list(map(kare, [1, 2, 3, 4]))',
        'map(fonksiyon, liste) bir iterator döndürür; list() ile listeye çevir.',
      ),
      quiz: [
        q('GIL neyi sınırlar?', [
          'Aynı anda birden fazla Python bytecode çalışmasını',
          'Dosya boyutunu',
          'Ağ hızını',
          'Bellek kullanımını',
        ], 0, 'GIL, CPython’da aynı anda tek thread’in bytecode çalıştırmasını sağlar.'),
        q('Hangi iş için threading daha uygundur?', [
          'CPU ağırlıklı hesaplama',
          'Ağ bekleme (I/O)',
          'Görüntü işleme',
          'Matris çarpımı',
        ], 1, 'I/O bekleyen işlerde thread’ler verimlidir.'),
        q('CPU ağırlıklı işlerde hangi yaklaşım daha uygundur?', [
          'threading',
          'multiprocessing',
          'while döngüsü',
          'lambda',
        ], 1, 'multiprocessing gerçek paralel süreçler kullanır.'),
      ],
    },
    {
      id: 'm11-l02',
      title: 'multiprocessing',
      minutes: 8,
      goal: 'Süreç tabanlı paralelliği ve ne zaman kullanılacağını öğren.',
      sections: [
        p('<code>multiprocessing</code>, her iş için ayrı bir Python süreci başlatır. GIL’i aşarak CPU ağırlıklı işlerde gerçek paralellik sağlar.'),
        code(`from multiprocessing import Pool\n\ndef kare(x):\n    return x * x\n\nif __name__ == "__main__":\n    with Pool() as pool:\n        print(pool.map(kare, [1, 2, 3, 4]))`, { runnable: false, caption: 'multiprocessing (sunucu/terminal)' }),
        p('Süreçler ayrı bellek alanlarına sahiptir; veri paylaşımı thread’lere göre daha maliyetlidir. Küçük işler için thread veya asyncio daha iyi olabilir.'),
        list([
          '<strong>multiprocessing:</strong> CPU ağırlıklı işler, gerçek paralellik.',
          '<strong>threading:</strong> I/O bekleyen işler, hafif.',
          '<strong>asyncio:</strong> Çok sayıda eşzamanlı bağlantı, tek thread.',
        ]),
        warn('Windows’ta multiprocessing kullanırken kodun <code>if __name__ == "__main__":</code> koruması içinde olması gerekir.'),
      ],
      task: task(
        '<code>os.cpu_count()</code> ile mantıksal işlemci sayısını <code>islem_sayisi</code> değişkenine al; değer yoksa 1 kullan. <code>en_az_bir</code> değişkeni sayının 1’den büyük veya eşit olduğunu göstersin.',
        'import os\n\nislem_sayisi = \nen_az_bir = \n',
        [
          'assert isinstance(islem_sayisi, int)',
          'assert islem_sayisi >= 1',
          'assert en_az_bir is True',
        ],
        'import os\nislem_sayisi = os.cpu_count() or 1\nen_az_bir = islem_sayisi >= 1',
        'os.cpu_count() None dönebilir; or 1 ile varsayılan ver.',
      ),
      quiz: [
        q('multiprocessing ne sağlar?', [
          'Ayrı süreçlerle paralellik',
          'Daha az bellek',
          'Otomatik import',
          'Dosya sıkıştırma',
        ], 0, 'Her iş ayrı süreçte çalışır.'),
        q('Süreçler arasında veri paylaşımı nasıldır?', [
          'Thread’lerden daha kolay',
          'Thread’lerden daha maliyetli',
          'İmkânsız',
          'Otomatik',
        ], 1, 'Ayrı bellek alanları nedeniyle paylaşım daha maliyetlidir.'),
        q('Hangi iş multiprocessing için uygundur?', [
          'Ağ isteği beklemek',
          'CPU ağırlıklı hesaplama',
          'Dosya okuma',
          'Klavye dinleme',
        ], 1, 'CPU ağırlıklı işler gerçek paralellikten fayda görür.'),
      ],
    },
    {
      id: 'm11-l03',
      title: 'asyncio ile Asenkron Programlama',
      minutes: 10,
      goal: 'async/await ile beklemeli işleri tek thread’de verimli yönet.',
      sections: [
        p('<code>asyncio</code>, <code>async def</code> ile tanımlanan coroutine’ler sayesinde beklemeli işleri (ağ, dosya) tek thread’de eşzamanlı yürütür.'),
        code(`import asyncio\n\nasync def islem(ad, sure):\n    print(f"{ad} başladı")\n    await asyncio.sleep(sure)\n    print(f"{ad} bitti")\n\nasync def main():\n    await asyncio.gather(\n        islem("A", 0.2),\n        islem("B", 0.1),\n    )\n\nasyncio.run(main())`, { runnable: false, caption: 'asyncio (terminal)' }),
        p('<code>await</code>, coroutine’in sonucunu beklerken kontrolü olay döngüsüne bırakır. <code>asyncio.gather</code> birden çok işi eşzamanlı başlatır.'),
        list([
          '<code>async def</code> coroutine tanımlar.',
          '<code>await</code> yalnızca async fonksiyon içinde kullanılır.',
          '<code>asyncio.run(main())</code> olay döngüsünü başlatır.',
        ]),
        warn('Async fonksiyonu normal fonksiyon gibi çağırmak coroutine nesnesi döndürür; çalıştırmak için await veya asyncio.run gerekir.'),
      ],
      task: task(
        '<code>async def topla(a, b)</code> ve <code>async def iki_kat(deger)</code> coroutine’lerini tanımla. topla a+b, iki_kat değerin 2 katını döndürsün.',
        'import asyncio\nimport inspect\n\nasync def topla(a, b):\n    pass\n\nasync def iki_kat(deger):\n    pass\n',
        [
          'assert inspect.iscoroutinefunction(topla)',
          'assert inspect.iscoroutinefunction(iki_kat)',
          'coro = topla(2, 3)\nassert inspect.isawaitable(coro)\ncoro.close()',
        ],
        'import asyncio\nimport inspect\n\nasync def topla(a, b):\n    return a + b\n\nasync def iki_kat(deger):\n    return deger * 2',
        'Fonksiyonları async def ile tanımla; gövdelerinde return kullan.',
      ),
      quiz: [
        q('async def ne tanımlar?', ['Normal fonksiyon', 'Coroutine', 'Sınıf', 'Modül'], 1, 'async def coroutine tanımlar.'),
        q('await nerede kullanılır?', ['Her yerde', 'Sadece async fonksiyon içinde', 'Sadece sınıflarda', 'Sadece döngülerde'], 1, 'await yalnızca async fonksiyon içinde kullanılabilir.'),
        q('asyncio.gather ne yapar?', [
          'İşleri sırayla çalıştırır',
          'Birden çok coroutine’i eşzamanlı başlatır',
          'Dosya açar',
          'Thread oluşturur',
        ], 1, 'gather, verilen awaitable’ları birlikte çalıştırır.'),
      ],
    },
    {
      id: 'm11-l04',
      title: 'HTTP, API ve requests',
      minutes: 9,
      goal: 'Bir API’den veri çekmeyi ve JSON yanıtını işlemeyi öğren.',
      sections: [
        p('Web API’leri genellikle JSON döndürür. Python’da en yaygın HTTP istemcisi <code>requests</code> paketidir.'),
        code(`import requests\n\nyanit = requests.get("https://api.github.com/users/octocat", timeout=10)\nprint(yanit.status_code)\nveri = yanit.json()\nprint(veri["login"])`, { runnable: false, caption: 'requests (terminal)' }),
        p('Standart kütüphanedeki <code>urllib.request</code> ile de istek atılabilir; ancak requests daha okunaklıdır.'),
        code(`from urllib.request import urlopen\nimport json\n\nwith urlopen("https://api.github.com/users/octocat", timeout=10) as yanit:\n    veri = json.loads(yanit.read().decode("utf-8"))\n    print(veri["login"])`, { runnable: false, caption: 'urllib' }),
        list([
          '<code>status_code</code>: 200 başarılı, 404 bulunamadı, 500 sunucu hatası.',
          '<code>json()</code>: yanıtı Python sözlüğüne çevirir.',
          'API anahtarı gerekiyorsa header içinde gönderilir.',
        ]),
        warn('Bu uygulama tarayıcıda çalıştığı için dış API istekleri CORS/offline nedeniyle başarısız olabilir. Örnekleri gerçek terminalde dene.'),
      ],
      task: task(
        '<code>yanit</code> JSON metnini ayrıştır; <code>ad</code> ve <code>yas</code> değişkenlerini al. <code>durum</code> değişkenine “başarılı” ata (HTTP 200 varsayımıyla).',
        'import json\n\nyanit = \'{"ad": "Ada", "yas": 21}\'\nveri = json.loads(yanit)\n\nad = \nyas = \ndurum = \n',
        [
          'assert ad == "Ada"',
          'assert yas == 21',
          'assert durum == "başarılı"',
        ],
        'import json\n\nyanit = \'{"ad": "Ada", "yas": 21}\'\nveri = json.loads(yanit)\n\nad = veri["ad"]\nyas = veri["yas"]\ndurum = "başarılı"',
        'JSON ayrıştırılmış veri bir sözlüktür; anahtarlarla değerlere eriş.',
      ),
      quiz: [
        q('HTTP 200 ne anlama gelir?', ['Bulunamadı', 'Başarılı', 'Sunucu hatası', 'Yetkisiz'], 1, '200 OK başarılı istektir.'),
        q('requests.get(...).json() ne döndürür?', [
          'Ham metin',
          'Python nesnesi (genellikle sözlük)',
          'Durum kodu',
          'Header',
        ], 1, 'json() yanıt gövdesini Python nesnesine çevirir.'),
        q('API anahtarı genellikle nerede gönderilir?', ['URL sonunda', 'Header içinde', 'Dosya adında', 'Port numarasında'], 1, 'API anahtarları genellikle Authorization header’ında gönderilir.'),
      ],
    },
    {
      id: 'm11-l05',
      title: 'SQLite ve FastAPI’ye Giriş',
      minutes: 10,
      goal: 'SQLite ile veri sakla, FastAPI ile API mantığını tanı.',
      sections: [
        p('SQLite, dosya tabanlı hafif bir veritabanıdır; Python’un standart kütüphanesinde gelir.'),
        code(`import sqlite3\n\nbaglanti = sqlite3.connect(":memory:")\nimlec = baglanti.cursor()\nimlec.execute("CREATE TABLE ogrenciler (ad TEXT, yas INTEGER)")\nimlec.execute("INSERT INTO ogrenciler VALUES (?, ?)", ("Ada", 21))\nbaglanti.commit()\n\nimlec.execute("SELECT ad, yas FROM ogrenciler")\nprint(imlec.fetchall())\nbaglanti.close()`, { caption: 'SQLite' }),
        p('FastAPI, modern ve hızlı bir Python web framework’üdür. Tip ipuçlarıyla otomatik doğrulama ve dokümantasyon sağlar.'),
        code(`from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/merhaba")\ndef merhaba(isim: str = "Dünya"):\n    return {"mesaj": f"Merhaba, {isim}!"}`, { runnable: false, caption: 'FastAPI (sunucu)' }),
        list([
          'SQL parametrelerini <code>?</code> ile geçir; string birleştirme ile SQL injection’a açık kod yazma.',
          'FastAPI’yi çalıştırmak için <code>uvicorn main:app --reload</code> kullanılır.',
          'Gerçek uygulamada SQLite yerine PostgreSQL/MySQL de tercih edilebilir.',
        ]),
        warn('Bu tarayıcı ortamında FastAPI sunucusu çalışmaz; kod örneği mantığı göstermek içindir.'),
      ],
      task: task(
        'Bellek içi SQLite veritabanında <code>ogrenciler</code> tablosu oluştur; “Ada”, 21 kaydını ekle; adı <code>ad</code> değişkenine oku.',
        'import sqlite3\n\nbaglanti = sqlite3.connect(":memory:")\nimlec = baglanti.cursor()\n# tablo oluştur, kayıt ekle, oku\n',
        [
          'assert ad == "Ada"',
        ],
        'import sqlite3\n\nbaglanti = sqlite3.connect(":memory:")\nimlec = baglanti.cursor()\nimlec.execute("CREATE TABLE ogrenciler (ad TEXT, yas INTEGER)")\nimlec.execute("INSERT INTO ogrenciler VALUES (?, ?)", ("Ada", 21))\nbaglanti.commit()\nimlec.execute("SELECT ad FROM ogrenciler")\nad = imlec.fetchone()[0]\nbaglanti.close()',
        'CREATE TABLE, INSERT, commit ve SELECT sırasını takip et; fetchone()[0] ilk sütunu verir.',
      ),
      quiz: [
        q('SQLite nedir?', ['Sunucu tabanlı veritabanı', 'Dosya tabanlı hafif veritabanı', 'Web framework', 'HTTP istemcisi'], 1, 'SQLite dosya tabanlı, gömülü bir veritabanıdır.'),
        q('SQL sorgusunda parametre için hangi işaret kullanılır?', ['?', '#', '$', '@'], 0, 'sqlite3 parametre yer tutucusu olarak ? kullanır.'),
        q('FastAPI ne sağlar?', [
          'Web API geliştirme',
          'Veritabanı yönetimi',
          'Görüntü işleme',
          'Oyun motoru',
        ], 0, 'FastAPI, Python ile web API’leri geliştirmek için kullanılır.'),
      ],
    },
  ],
};
