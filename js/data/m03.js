import { p, code, tip, warn, info, list, table, task, q } from './helpers.js';

export default {
  id: 'm03',
  level: 'baslangic',
  title: 'Döngüler',
  icon: '🔁',
  description: 'while ve for ile tekrar eden işler yap; break, continue ve iç içe döngüleri öğren.',
  lessons: [
    {
      id: 'm03-l01',
      title: 'while Döngüsü',
      minutes: 7,
      goal: 'Koşul doğru olduğu sürece çalışan while döngüsünü kullan.',
      sections: [
        p('<code>while</code> döngüsü, koşul <code>True</code> olduğu sürece bloğu tekrar çalıştırır. Koşulun bir noktada <code>False</code> olmasına dikkat et; yoksa sonsuz döngü oluşur.'),
        code(`sayac = 5\nwhile sayac > 0:\n    print(sayac)\n    sayac -= 1\nprint("Bitti!")`, { caption: 'Geri sayım' }),
        p('Döngüde kullanılan değişkeni güncellemeyi unutma:'),
        code(`# Sonsuz döngü! (deneme)\n# while True:\n#     print("dur")`, { runnable: false, caption: 'Dikkat' }),
        warn('Bu uygulamada sonsuz döngüler 12 saniye sonra otomatik durdurulur, ama gerçek projelerde bu bir hatadır.'),
        tip('Kaç kez döneceğini biliyorsan <code>for</code> daha uygundur; bilmiyorsan <code>while</code> tercih et.'),
      ],
      task: task(
        '<code>while</code> kullanarak 1’den 10’a kadar sayıların toplamını <code>toplam</code> değişkeninde hesapla.',
        'toplam = 0\nsayi = 1\n\n# while döngüsünü tamamla\n',
        [
          'assert toplam == 55',
          'assert sayi == 11',
        ],
        'toplam = 0\nsayi = 1\nwhile sayi <= 10:\n    toplam += sayi\n    sayi += 1',
        'Döngü koşulu sayi <= 10 olsun; her turda toplam ve sayi güncellensin.',
      ),
      quiz: [
        q('while döngüsü ne zaman durur?', [
          'Her turdan sonra',
          'Koşul False olduğunda',
          'break yazılınca her zaman',
          'Program bitince',
        ], 1, 'while, koşul False olana kadar devam eder.'),
        q('Sonsuz döngüye neden olan şey nedir?', [
          'Koşulun hiç False olmaması',
          'print kullanmak',
          'Değişken tanımlamak',
          'Girinti kullanmak',
        ], 0, 'Döngü değişkeni güncellenmezse koşul hep True kalabilir.'),
        q('Aşağıdaki kod kaç kez yazdırır? i=0; while i<3: print(i); i+=1', ['2', '3', '4', 'Sonsuz'], 1, 'i 0, 1, 2 için üç kez çalışır.'),
      ],
    },
    {
      id: 'm03-l02',
      title: 'for Döngüsü ve range()',
      minutes: 8,
      goal: 'for ile bir koleksiyon veya sayı aralığı üzerinde dönmeyi öğren.',
      sections: [
        p('<code>for</code> döngüsü, bir koleksiyonun elemanlarını veya <code>range()</code> ile üretilen sayıları sırayla işler.'),
        code(`for i in range(5):\n    print(i)`, { caption: '0’dan 4’e kadar' }),
        p('<code>range()</code> üç biçimde kullanılır:'),
        table(
          ['Kullanım', 'Üretilen değerler'],
          [
            ['range(5)', '0, 1, 2, 3, 4'],
            ['range(2, 6)', '2, 3, 4, 5'],
            ['range(1, 10, 2)', '1, 3, 5, 7, 9'],
            ['range(5, 0, -1)', '5, 4, 3, 2, 1'],
          ],
        ),
        code(`toplam = 0\nfor sayi in range(1, 6):\n    toplam += sayi\nprint(toplam)  # 15`, { caption: 'for ile toplam' }),
        info('range() son değeri dahil etmez. <code>range(1, 6)</code> 1’den 5’e kadardır.'),
      ],
      task: task(
        '<code>for</code> ve <code>range()</code> kullanarak 1–10 arasındaki çift sayıların toplamını <code>cift_toplam</code> değişkeninde hesapla.',
        'cift_toplam = 0\n# for döngüsünü yaz\n',
        [
          'assert cift_toplam == 30',
        ],
        'cift_toplam = 0\nfor sayi in range(1, 11):\n    if sayi % 2 == 0:\n        cift_toplam += sayi',
        'range(1, 11) kullan; sayi % 2 == 0 kontrolüyle çiftleri topla.',
      ),
      quiz: [
        q('range(3) hangi değerleri üretir?', ['1,2,3', '0,1,2', '0,1,2,3', '3'], 1, 'range(n) 0’dan n-1’e kadar üretir.'),
        q('range(1, 10, 3) hangi değerleri üretir?', ['1,4,7', '1,3,5,7,9', '1,2,3', '3,6,9'], 0, '1’den başlar, 3’er artar, 10’a kadar (dahil değil).'),
        q('for döngüsü ne üzerinde dönebilir?', [
          'Sadece sayılar',
          'Sadece metinler',
          'Liste, metin, range gibi yinelenebilir her şey',
          'Sadece range',
        ], 2, 'for, yinelenebilir (iterable) her nesne üzerinde çalışır.'),
      ],
    },
    {
      id: 'm03-l03',
      title: 'break, continue ve else',
      minutes: 7,
      goal: 'Döngüyü erken bitirmeyi, turu atlamayı ve döngü else’ini öğren.',
      sections: [
        p('<code>break</code> döngüyü tamamen bitirir; <code>continue</code> o turu atlayıp sonraki tura geçer.'),
        code(`for sayi in range(1, 10):\n    if sayi == 5:\n        break\n    print(sayi)`, { caption: 'break' }),
        code(`for sayi in range(1, 6):\n    if sayi % 2 == 0:\n        continue\n    print(sayi)`, { caption: 'continue: sadece tekler' }),
        p('Python’da döngünün <code>else</code> bloğu, döngü <code>break</code> olmadan normal biterse çalışır. “Aradım ama bulamadım” durumunu ifade etmek için kullanışlıdır.'),
        code(`for sayi in range(10, 20):\n    if sayi % 7 == 0:\n        print("Bulundu:", sayi)\n        break\nelse:\n    print("7’ye bölünen sayı yok")`, { caption: 'for-else' }),
      ],
      task: task(
        '10–50 aralığında 7’ye tam bölünen ilk sayıyı bulup <code>bulunan</code> değişkenine ata; bulunca döngüden çık.',
        'bulunan = None\nfor sayi in range(10, 51):\n    pass  # burayı doldur\n',
        [
          'assert bulunan == 14',
        ],
        'bulunan = None\nfor sayi in range(10, 51):\n    if sayi % 7 == 0:\n        bulunan = sayi\n        break',
        'sayi % 7 == 0 olduğunda bulunan değişkenine ata ve break ile çık.',
      ),
      quiz: [
        q('break ne yapar?', ['Turu atlar', 'Döngüyü bitirir', 'Programı kapatır', 'Hata verir'], 1, 'break, içinde bulunduğu döngüyü tamamen sonlandırır.'),
        q('continue ne yapar?', ['Döngüyü bitirir', 'O turu atlar', 'Programı durdurur', 'Değişken siler'], 1, 'continue, o turun kalanını atlayıp sonraki tura geçer.'),
        q('for-else bloğu ne zaman çalışır?', [
          'Her zaman',
          'break çalışırsa',
          'Döngü break olmadan biterse',
          'Döngü hiç başlamazsa',
        ], 2, 'else, döngü normal şekilde tamamlanırsa çalışır.'),
      ],
    },
    {
      id: 'm03-l04',
      title: 'İç İçe Döngüler',
      minutes: 8,
      goal: 'Bir döngünün içinde başka bir döngü kullanarak tablo ve desen üret.',
      sections: [
        p('İç içe döngülerde dış döngü her turda iç döngüyü baştan çalıştırır. Çarpım tablosu klasik örnektir:'),
        code(`for i in range(1, 4):\n    for j in range(1, 4):\n        print(i * j, end=" ")\n    print()`, { caption: 'Çarpım tablosu (3x3)' }),
        p('İç döngünün her turunda <code>print(..., end=" ")</code> aynı satırda yazdırır; dış döngünün sonunda <code>print()</code> yeni satıra geçer.'),
        warn('İç içe döngülerde toplam tur sayısı çarpılır: 100 × 100 = 10.000 tur. Büyük verilerde performansı etkileyebilir.'),
        tip('Desen yazdırırken satır sonlarını <code>\\n</code> ile birleştirmek, print çağrılarını azaltır.'),
      ],
      task: task(
        'İç içe döngüyle şu deseni <code>yildizlar</code> metnine yaz: birinci satır <code>*</code>, ikinci <code>**</code>, üçüncü <code>***</code> (satırlar arasında yeni satır).',
        'yildizlar = ""\n# iç içe döngüyle deseni oluştur\n',
        [
          'assert yildizlar == "*\\n**\\n***"',
        ],
        'yildizlar = ""\nfor i in range(1, 4):\n    for j in range(i):\n        yildizlar += "*"\n    if i < 3:\n        yildizlar += "\\n"',
        'Dış döngü satırları, iç döngü o satırdaki yıldızları oluştursun. Son satır hariç \\n ekle.',
      ),
      quiz: [
        q('İç içe 3 ve 4 turluk döngüde iç blok kaç kez çalışır?', ['7', '12', '3', '4'], 1, '3 × 4 = 12 kez çalışır.'),
        q('print(..., end=" ") ne yapar?', [
          'Yeni satıra geçer',
          'Aynı satırda boşlukla devam eder',
          'Hiçbir şey yazmaz',
          'Hata verir',
        ], 1, 'end parametresi satır sonu davranışını değiştirir.'),
        q('İç döngü her dış turda ne olur?', [
          'Devam eder',
          'Baştan başlar',
          'Sonsuza gider',
          'Silinir',
        ], 1, 'Dış döngünün her turunda iç döngü yeniden baştan çalışır.'),
      ],
    },
    {
      id: 'm03-l05',
      title: 'Mini Proje: Sayı Tahmin Oyunu',
      minutes: 10,
      goal: 'while, input ve koşulları birleştirerek küçük bir oyun yaz.',
      sections: [
        p('Şimdiye kadar öğrendiklerini birleştirelim: bilgisayar bir sayı tutsun, kullanıcı tahmin etsin. Her tahminde “daha büyük” veya “daha küçük” ipucu verilsin.'),
        code(`gizli = 7\n\ntahmin = int(input())\nwhile tahmin != gizli:\n    if tahmin < gizli:\n        print("Daha büyük")\n    else:\n        print("Daha küçük")\n    tahmin = int(input())\n\nprint("Bildin!")`, { caption: 'Sayı tahmin oyunu', stdin: '3\n9\n7' }),
        p('Gerçek oyunda rastgele sayı için <code>random</code> modülü kullanılır (M7’de göreceğiz). Şimdilik sabit bir sayıyla mantığı kur.'),
        tip('Kullanıcı çok fazla tahmin yaparsa döngüyü bitirmek için bir sayaç ekleyebilirsin.'),
      ],
      task: task(
        'Gizli sayı 7 olsun. Kullanıcıdan tahminleri input() ile al; her yanlış tahminde “Daha büyük” veya “Daha küçük” yazdır; doğru tahminde “Bildin!” yazdır ve döngüden çık.',
        'gizli = 7\n# while döngüsünü yaz\n',
        [],
        'gizli = 7\ntahmin = int(input())\nwhile tahmin != gizli:\n    if tahmin < gizli:\n        print("Daha büyük")\n    else:\n        print("Daha küçük")\n    tahmin = int(input())\nprint("Bildin!")',
        'Önce bir tahmin al; tahmin gizliye eşit değilken ipucu ver ve yeni tahmin al.',
        'Daha büyük\nDaha küçük\nBildin!',
        '3\n9\n7',
      ),
      quiz: [
        q('Oyun döngüsü hangi koşulda devam eder?', [
          'tahmin == gizli',
          'tahmin != gizli',
          'gizli > 0',
          'True her zaman',
        ], 1, 'Tahmin gizli sayıya eşit olmadığı sürece yeni tahmin istenir.'),
        q('Kullanıcı 3 tahmin ettiğinde (gizli 7) hangi mesaj yazılır?', [
          'Daha küçük',
          'Daha büyük',
          'Bildin!',
          'Hata',
        ], 1, '3 < 7 olduğu için daha büyük bir sayı tahmin etmesi gerekir.'),
        q('int(input()) neden kullanılır?', [
          'Metni sayıya çevirmek için',
          'Rastgele sayı üretmek için',
          'Döngüyü bitirmek için',
          'Dosya açmak için',
        ], 0, 'input() metin döndürür; karşılaştırma için int() ile sayıya çevrilir.'),
      ],
    },
  ],
};
