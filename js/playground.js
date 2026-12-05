import './app.js';
import { toast } from './app.js';
import { runner } from './runner.js';
import { createEditor } from './editor.js';
import { debounce } from './utils.js';

const STORAGE_KEY = 'pyakademi.playground.code';

const EXAMPLES = [
  {
    name: 'Merhaba Dünya',
    code: 'print("Merhaba, Dünya!")\n',
  },
  {
    name: 'Değişkenler ve f-string',
    code: 'ad = "Ada"\nyas = 21\nprint(f"{ad} {yas} yaşında.")\n',
  },
  {
    name: 'Koşullar',
    code: 'puan = 85\n\nif puan >= 90:\n    print("A")\nelif puan >= 80:\n    print("B")\nelse:\n    print("C")\n',
  },
  {
    name: 'Döngüler',
    code: 'toplam = 0\nfor sayi in range(1, 11):\n    toplam += sayi\nprint("Toplam:", toplam)\n',
  },
  {
    name: 'Fonksiyonlar',
    code: 'def kare(x):\n    return x * x\n\nfor sayi in range(1, 6):\n    print(sayi, kare(sayi))\n',
  },
  {
    name: 'Liste ve sözlük',
    code: 'notlar = {"Ada": 90, "Bora": 75, "Cem": 60}\nortalama = sum(notlar.values()) / len(notlar)\nprint("Ortalama:", ortalama)\nprint("En yüksek:", max(notlar, key=notlar.get))\n',
  },
  {
    name: 'input() örneği',
    code: 'isim = input()\nyas = int(input())\nprint(f"{isim}, gelecek yıl {yas + 1} yaşında olacak.")\n',
  },
  {
    name: 'Hata yakalama',
    code: 'try:\n    sayi = int("abc")\nexcept ValueError:\n    print("Geçersiz sayı")\nfinally:\n    print("Bitti")\n',
  },
  {
    name: 'Dosya işlemleri',
    code: 'with open("deneme.txt", "w", encoding="utf-8") as f:\n    f.write("merhaba dünya")\n\nwith open("deneme.txt", encoding="utf-8") as f:\n    print(f.read())\n',
  },
  {
    name: 'OOP',
    code: 'class Ogrenci:\n    def __init__(self, ad, yas):\n        self.ad = ad\n        self.yas = yas\n\n    def tanit(self):\n        return f"{self.ad}, {self.yas} yaşında"\n\nprint(Ogrenci("Ada", 21).tanit())\n',
  },
];

const editorEl = document.getElementById('editor');
const consoleEl = document.getElementById('console');
const statusEl = document.getElementById('python-status');
const stdinEl = document.getElementById('stdin');
const runBtn = document.getElementById('run-btn');
const exampleSelect = document.getElementById('example-select');

let savedCode = null;
try {
  savedCode = localStorage.getItem(STORAGE_KEY);
} catch {
  savedCode = null;
}

const saveCode = debounce((code) => {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // yoksay
  }
}, 350);

const editor = createEditor(editorEl, savedCode && savedCode.trim() ? savedCode : EXAMPLES[0].code, {
  onChange: (code) => saveCode(code),
  placeholder: 'Python kodunu buraya yaz…',
});

for (const [index, example] of EXAMPLES.entries()) {
  const option = document.createElement('option');
  option.value = String(index);
  option.textContent = example.name;
  exampleSelect.appendChild(option);
}

exampleSelect.addEventListener('change', () => {
  const example = EXAMPLES[Number(exampleSelect.value)];
  if (example) {
    editor.setCode(example.code);
    toast(`Örnek yüklendi: ${example.name}`, 'info', 1800);
  }
  exampleSelect.value = '';
});

function setStatus(state, detail = '') {
  if (!statusEl) return;
  statusEl.classList.remove('is-ready', 'is-loading', 'is-error');
  if (state === 'loading') {
    statusEl.classList.add('is-loading');
    statusEl.textContent = 'Python yükleniyor…';
  } else if (state === 'ready') {
    statusEl.classList.add('is-ready');
    statusEl.textContent = `Python hazır${detail ? ` · ${detail}` : ''}`;
  } else if (state === 'error') {
    statusEl.classList.add('is-error');
    statusEl.textContent = 'Python yüklenemedi';
  } else {
    statusEl.textContent = 'Python yüklenmedi';
  }
}

runner.onStatus = (state, detail) => setStatus(state, detail);

function clearConsole() {
  if (!consoleEl) return;
  consoleEl.innerHTML = '';
}

let runningLine = null;

function showRunning() {
  if (!consoleEl) return;
  clearConsole();
  runningLine = document.createElement('span');
  runningLine.className = 'line line--muted';
  runningLine.textContent = 'Çalışıyor…\n';
  consoleEl.appendChild(runningLine);
}

function clearRunning() {
  if (runningLine && runningLine.parentNode) runningLine.remove();
  runningLine = null;
}

function appendConsole(text, isError = false) {
  if (!consoleEl) return;
  clearRunning();
  if (consoleEl.querySelector('.console-empty')) consoleEl.innerHTML = '';
  const line = document.createElement('span');
  line.className = `line${isError ? ' line--err' : ''}`;
  line.textContent = text;
  consoleEl.appendChild(line);
  consoleEl.scrollTop = consoleEl.scrollHeight;
}

async function run() {
  if (!runBtn) return;
  runBtn.disabled = true;
  runBtn.textContent = 'Çalışıyor…';
  showRunning();
  const started = performance.now();

  try {
    const result = await runner.run(editor.getCode(), {
      stdin: stdinEl?.value || '',
      timeout: 15000,
      onStream: (stream, text) => appendConsole(text, stream === 'stderr'),
    });
    const duration = ((performance.now() - started) / 1000).toFixed(1);
    if (result.error) {
      appendConsole(result.error, true);
    } else if (result.result) {
      appendConsole(`→ ${result.result}\n`, false);
    }
    if (!result.error && !result.stdout && !result.result) {
      appendConsole('Kod başarıyla çalıştı ama ekrana bir şey yazdırmadı. Çıktı için print(...) kullan.\n', false);
    }
    appendConsole(`\n— ${duration} sn\n`, false);
  } catch (error) {
    clearRunning();
    appendConsole(error.message || 'Çalıştırma hatası.', true);
  } finally {
    runBtn.disabled = false;
    runBtn.textContent = '▶ Çalıştır';
  }
}

runBtn?.addEventListener('click', run);

document.getElementById('clear-btn')?.addEventListener('click', () => {
  if (!confirm('Editördeki kodu temizlemek istediğine emin misin?')) return;
  editor.setCode('');
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // yoksay
  }
  editor.focus();
});

document.getElementById('clear-output')?.addEventListener('click', () => {
  clearConsole();
  appendConsole('Kodu çalıştırınca çıktı burada görünecek.\n', false);
});

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    run();
  }
});

setStatus('idle');
