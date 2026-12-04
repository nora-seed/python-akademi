import { p, code, tip, warn, info, list, table, task, q } from './helpers.js';

export default {
  id: 'm12',
  level: 'ileri',
  title: 'Test, Algoritma ve Proje',
  icon: '🏁',
  description: 'Test yaz, hata ayıkla, algoritma karmaşıklığını öğren ve bitirme projesini tamamla.',
  lessons: [
    {
      id: 'm12-l01',
      title: 'unittest ile Test Yazma',
      minutes: 9,
      goal: 'Fonksiyonlarını otomatik testlerle doğrulamayı öğren.',
      sections: [
        p('Test, kodun beklenen şekilde çalıştığını otomatik olarak kontrol eder. Python’un standart kütüphanesinde <code>unittest</code> vardır.'),
        code(`import unittest\n\ndef topla(a, b):\n    return a + b\n\nclass TestTopla(unittest.TestCase):\n    def test_topla(self):\n        self.assertEqual(topla(2, 3), 5)\n        self.assertEqual(topla(-1, 1), 0)\n\n# Normalde: unittest.main()`, { caption: 'unittest' }),
        p('Yaygın assertion metotları:'),
        table(
          ['Metot', 'Kontrol'],
          [
            ['assertEqual(a, b)', 'a == b'],
            ['assertTrue(x)', 'x doğru mu?'],
            ['assertFalse(x)', 'x yanlış mı?'],
            ['assertIn(a, b)', 'a, b içinde mi?'],
            ['assertRaises(Hata)', 'Hata fırlatılıyor mu?'],
          ],
        ),
        info('Test dosyalarını <code>test_</code> önekiyle adlandırmak yaygın bir alışkanlıktır. pytest, unittest testlerini de çalıştırabilir.'),
        tip('Her test tek bir davranışı kontrol etsin; test adı ne test ettiğini anlatsın.'),
      ],
      task: task(
        '<code>carp(a, b)</code> fonksiyonu ve <code>TestCarp</code> adında bir <code>unittest.TestCase</code> sınıfı yaz. <code>test_carp</code> metodunda en az iki kontrol olsun.',
        'import unittest\n\ndef carp(a, b):\n    pass\n\nclass TestCarp(unittest.TestCase):\n    pass\n',
        [
          'assert carp(2, 3) == 6',
          'assert issubclass(TestCarp, unittest.TestCase)',
          'test = TestCarp("test_carp")\nresult = unittest.TestResult()\ntest.run(result)\nassert result.wasSuccessful()',
        ],
        'import unittest\n\ndef carp(a, b):\n    return a * b\n\nclass TestCarp(unittest.TestCase):\n    def test_carp(self):\n        self.assertEqual(carp(2, 3), 6)\n        self.assertEqual(carp(-2, 4), -8)',
        'TestCarp sınıfı unittest.TestCase’ten türesin; test metodunda assertEqual kullan.',
      ),
      quiz: [
        q('unittest’te eşitlik kontrolü için hangi metot kullanılır?', ['assertTrue', 'assertEqual', 'assertIn', 'assertRaises'], 1, 'assertEqual iki değerin eşitliğini kontrol eder.'),
        q('Test sınıfı hangi sınıftan türetilir?', ['object', 'unittest.TestCase', 'Exception', 'Test'], 1, 'Test sınıfları unittest.TestCase’ten türer.'),
        q('Test metotları genellikle hangi önekle başlar?', ['check_', 'test_', 'assert_', 'run_'], 1, 'unittest test_ ile başlayan metotları çalıştırır.'),
      ],
    },
    {
      id: 'm12-l02',
      title: 'Hata Ayıklama ve logging',
      minutes: 8,
      goal: 'print yerine logging kullanmayı ve sistematik hata ayıklamayı öğren.',
      sections: [
        p('Hata ayıklarken geçici <code>print()</code> yerine <code>logging</code> kullanmak daha profesyoneldir; seviye kontrolü ve kalıcı kayıt sağlar.'),
        code(`import logging\n\nlogging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")\n\ndef bol(a, b):\n    logging.debug("bol çağrıldı: %s / %s", a, b)\n    if b == 0:\n        logging.error("Sıfıra bölme denemesi")\n        return None\n    return a / b\n\nprint(bol(10, 2))\nprint(bol(5, 0))`, { caption: 'logging' }),
        p('Log seviyeleri: <code>DEBUG</code> < <code>INFO</code> < <code>WARNING</code> < <code>ERROR</code> < <code>CRITICAL</code>.'),
        list([
          'Hata mesajını ve traceback’i sonuna kadar oku.',
          'Sorunu en küçük tekrar edilebilir örneğe indir.',
          'Varsayımlarını log veya assert ile kontrol et.',
          'Düzeltmeden sonra test yaz.',
        ]),
        tip('Python 3.7+ ile <code>breakpoint()</code> kullanarak hata ayıklayıcıya girebilirsin.'),
      ],
      task: task(
        '<code>ortalama(sayilar)</code> fonksiyonu boş listede <code>logging.warning</code> ile uyarı verip 0 döndürsün; dolu listede ortalamayı döndürsün.',
        'import logging\n\ndef ortalama(sayilar):\n    pass\n',
        [
          'assert ortalama([2, 4]) == 3.0',
          'assert ortalama([]) == 0',
          'assert ortalama([10]) == 10.0',
        ],
        'import logging\n\ndef ortalama(sayilar):\n    if not sayilar:\n        logging.warning("Boş liste için ortalama 0 kabul edildi.")\n        return 0\n    return sum(sayilar) / len(sayilar)',
        'Önce boş liste kontrolü yap; logging.warning çağır ve 0 döndür.',
      ),
      quiz: [
        q('Hangi log seviyesi en ayrıntılıdır?', ['INFO', 'WARNING', 'DEBUG', 'ERROR'], 2, 'DEBUG en ayrıntılı seviyedir.'),
        q('logging.basicConfig ne yapar?', [
          'Log sistemini yapılandırır',
          'Dosya siler',
          'Test çalıştırır',
          'Ağ bağlantısı kurar',
        ], 0, 'Temel log yapılandırmasını ayarlar.'),
        q('Hata ayıklamada ilk adım ne olmalıdır?', [
          'Kodu tamamen silmek',
          'Hata mesajını okumak',
          'Yeni özellik eklemek',
          'Sunucuyu kapatmak',
        ], 1, 'Hata mesajı ve traceback sorunun yerini gösterir.'),
      ],
    },
    {
      id: 'm12-l03',
      title: 'Algoritma Karmaşıklığı',
      minutes: 9,
      goal: 'Big-O gösterimiyle algoritmaların büyüme hızını karşılaştır.',
      sections: [
        p('Big-O, girdi büyüdükçe algoritmanın çalışma süresinin veya bellek kullanımının nasıl arttığını gösterir.'),
        table(
          ['Karmaşıklık', 'Örnek', '1000 eleman'],
          [
            ['O(1)', 'Dizi indeksleme', '1 işlem'],
            ['O(log n)', 'İkili arama', '~10 işlem'],
            ['O(n)', 'Doğrusal arama', '1000 işlem'],
            ['O(n log n)', 'Verimli sıralama', '~10.000 işlem'],
            ['O(n²)', 'İç içe döngü', '1.000.000 işlem'],
          ],
        ),
        p('İkili arama, sıralı bir dizide her adımda arama alanını yarıya indirir; bu yüzden O(log n)’dir.'),
        code(`def ikili_arama(sirali, hedef):\n    sol, sag = 0, len(sirali) - 1\n    while sol <= sag:\n        orta = (sol + sag) // 2\n        if sirali[orta] == hedef:\n            return orta\n        if sirali[orta] < hedef:\n            sol = orta + 1\n        else:\n            sag = orta - 1\n    return -1\n\nprint(ikili_arama([1, 3, 5, 7, 9], 7))`, { caption: 'İkili arama' }),
        warn('İkili arama yalnızca sıralı dizilerde çalışır. Sıralama maliyeti O(n log n)’dir.'),
      ],
      task: task(
        '<code>dogrusal_arama(liste, hedef)</code> fonksiyonu hedefi bulursa indeksini, bulamazsa -1 döndürsün.',
        'def dogrusal_arama(liste, hedef):\n    pass\n',
        [
          'assert dogrusal_arama([10, 20, 30], 20) == 1',
          'assert dogrusal_arama([10, 20, 30], 99) == -1',
          'assert dogrusal_arama([], 5) == -1',
        ],
        'def dogrusal_arama(liste, hedef):\n    for indeks, deger in enumerate(liste):\n        if deger == hedef:\n            return indeks\n    return -1',
        'enumerate ile indeks ve değeri birlikte dolaş; eşleşince indeksi döndür.',
      ),
      quiz: [
        q('İkili aramanın karmaşıklığı nedir?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 1, 'Her adımda arama alanı yarıya iner.'),
        q('Doğrusal arama en kötü durumda kaç karşılaştırma yapar?', ['1', 'log n', 'n', 'n²'], 2, 'Tüm elemanlara bakılabilir; O(n).'),
        q('Big-O neyi ifade eder?', [
          'Kesin çalışma süresini',
          'Girdi büyüdükçe büyüme hızını',
          'Bellek adresini',
          'Kod satır sayısını',
        ], 1, 'Big-O, büyüme hızını (asimptotik davranış) ifade eder.'),
      ],
    },
    {
      id: 'm12-l04',
      title: 'Klasik Algoritmalar: Sıralama ve Özyineleme',
      minutes: 10,
      goal: 'Kabarcık sıralama, özyineleme ve ikili aramayı uygula.',
      sections: [
        p('Kabarcık sıralama (bubble sort), komşu elemanları karşılaştırıp yer değiştirir. Öğreticidir ama büyük verilerde yavaştır (O(n²)).'),
        code(`def kabarcik(sayilar):\n    dizi = sayilar[:]\n    for i in range(len(dizi)):\n        for j in range(len(dizi) - i - 1):\n            if dizi[j] > dizi[j + 1]:\n                dizi[j], dizi[j + 1] = dizi[j + 1], dizi[j]\n    return dizi\n\nprint(kabarcik([5, 1, 4, 2]))`, { caption: 'Kabarcık sıralama' }),
        p('Özyineleme (recursion), bir fonksiyonun kendisini çağırmasıdır. Her özyinelemeli fonksiyonun bir taban durumu olmalıdır.'),
        code(`def faktoriyel(n):\n    if n <= 1:\n        return 1\n    return n * faktoriyel(n - 1)\n\nprint(faktoriyel(5))  # 120`, { caption: 'Özyineleme' }),
        warn('Taban durumu olmayan özyineleme sonsuz döngüye ve RecursionError’a yol açar.'),
      ],
      task: task(
        '<code>faktoriyel(n)</code> fonksiyonunu özyinelemeli yaz; <code>ikili_arama(sirali, hedef)</code> fonksiyonunu uygula.',
        'def faktoriyel(n):\n    pass\n\ndef ikili_arama(sirali, hedef):\n    pass\n',
        [
          'assert faktoriyel(5) == 120',
          'assert faktoriyel(0) == 1',
          'assert ikili_arama([1, 3, 5, 7, 9], 7) == 3',
          'assert ikili_arama([1, 3, 5], 4) == -1',
        ],
        'def faktoriyel(n):\n    if n <= 1:\n        return 1\n    return n * faktoriyel(n - 1)\n\ndef ikili_arama(sirali, hedef):\n    sol, sag = 0, len(sirali) - 1\n    while sol <= sag:\n        orta = (sol + sag) // 2\n        if sirali[orta] == hedef:\n            return orta\n        if sirali[orta] < hedef:\n            sol = orta + 1\n        else:\n            sag = orta - 1\n    return -1',
        'faktoriyelde taban durumu n <= 1; ikili aramada sol/sag sınırlarını güncelle.',
      ),
      quiz: [
        q('Özyinelemeli fonksiyonda ne mutlaka olmalıdır?', ['Döngü', 'Taban durumu', 'Sınıf', 'Dosya'], 1, 'Taban durumu özyinelemeyi durdurur.'),
        q('Kabarcık sıralamanın karmaşıklığı nedir?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 3, 'İç içe döngüler nedeniyle O(n²).'),
        q('İkili arama hangi dizide çalışır?', ['Sırasız', 'Sıralı', 'Boş', 'Tek elemanlı'], 1, 'İkili arama sıralı dizilerde çalışır.'),
      ],
    },
    {
      id: 'm12-l05',
      title: 'Bitirme Projesi: CLI Görev Yöneticisi',
      minutes: 12,
      goal: 'Fonksiyonlar, listeler, sözlükler ve koşulları birleştirerek tam bir mini uygulama yaz.',
      sections: [
        p('Son projede basit bir görev yöneticisi yazalım. Her görev bir sözlük: <code>{"baslik": ..., "tamam": False}</code>.'),
        code(`def gorev_ekle(gorevler, baslik):\n    gorevler.append({"baslik": baslik, "tamam": False})\n    return gorevler\n\ndef gorev_tamamla(gorevler, indeks):\n    if 0 <= indeks < len(gorevler):\n        gorevler[indeks]["tamam"] = True\n\ndef gorev_listele(gorevler):\n    return [f"[{'x' if g['tamam'] else ' '}] {g['baslik']}" for g in gorevler]\n\ngorevler = []\ngorev_ekle(gorevler, "Python çalış")\ngorev_ekle(gorevler, "Spor yap")\ngorev_tamamla(gorevler, 0)\nprint(gorev_listele(gorevler))`, { caption: 'Görev yöneticisi' }),
        p('Bu proje; fonksiyon tasarımı, liste/sözlük kullanımı, koşullar, comprehension ve string biçimlendirmeyi bir araya getirir.'),
        tip('Gerçek bir CLI uygulamasında komutları <code>input()</code> ile alıp <code>while</code> döngüsünde çalıştırabilirsin.'),
        info('Tebrikler! Buraya kadar geldiysen final sınavına hazırsın. Sınavdan %70 alarak sertifikanı alabilirsin.'),
      ],
      task: task(
        '<code>gorev_ekle</code>, <code>gorev_tamamla</code> ve <code>gorev_listele</code> fonksiyonlarını yaz. İki görev ekle, ilkini tamamla; <code>liste</code> değişkenine listeyi al.',
        'def gorev_ekle(gorevler, baslik):\n    pass\n\ndef gorev_tamamla(gorevler, indeks):\n    pass\n\ndef gorev_listele(gorevler):\n    pass\n\ngorevler = []\n',
        [
          'gorevler = []\ngorev_ekle(gorevler, "Python")\ngorev_ekle(gorevler, "Spor")\ngorev_tamamla(gorevler, 0)\nassert gorevler[0]["tamam"] is True\nassert gorevler[1]["tamam"] is False\nliste = gorev_listele(gorevler)\nassert liste == ["[x] Python", "[ ] Spor"]',
        ],
        'def gorev_ekle(gorevler, baslik):\n    gorevler.append({"baslik": baslik, "tamam": False})\n    return gorevler\n\ndef gorev_tamamla(gorevler, indeks):\n    if 0 <= indeks < len(gorevler):\n        gorevler[indeks]["tamam"] = True\n\ndef gorev_listele(gorevler):\n    return [f"[{\'x\' if g[\'tamam\'] else \' \'}] {g[\'baslik\']}" for g in gorevler]\n\ngorevler = []\ngorev_ekle(gorevler, "Python")\ngorev_ekle(gorevler, "Spor")\ngorev_tamamla(gorevler, 0)\nliste = gorev_listele(gorevler)',
        'gorev_ekle sözlük eklesin; gorev_tamamla indeks kontrolü yapıp tamam=True yapsın; listele f-string ile [x]/[ ] üretsin.',
      ),
      quiz: [
        q('Görevler hangi veri yapısında tutuluyor?', ['Tek sayı', 'Sözlük listesi', 'Set', 'Dosya'], 1, 'Her görev bir sözlük, tümü bir liste.'),
        q('gorev_tamamla hangi kontrolü yapmalı?', [
          'İndeksin aralıkta olup olmadığını',
          'Başlığın uzunluğunu',
          'Dosya boyutunu',
          'Saat dilimini',
        ], 0, 'Geçersiz indeks hata vermesin diye aralık kontrolü gerekir.'),
        q('Liste çıktısında tamamlanmış görev nasıl gösterilir?', ['[ ]', '[x]', '(x)', 'done'], 1, 'Tamamlanan görev [x] ile işaretlenir.'),
      ],
    },
  ],
};
