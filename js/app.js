import {
  getTheme,
  setTheme,
  exportProgress,
  importProgress,
  resetProgress,
  getState,
} from './progress.js';
import { downloadFile } from './utils.js';

const ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M8 3v18"/></svg>',
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 9-3 3 3 3"/><path d="m16 9 3 3-3 3"/><path d="m13 6-2 12"/></svg>',
  exam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6l1 3h3v15H5V6h3z"/><path d="m9 13 2 2 4-4"/></svg>',
  certificate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="m9 13-2 8 5-3 5 3-2-8"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
  install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
};

const NAV = [
  { id: 'home', label: 'Ana Sayfa', href: './index.html', icon: ICONS.home },
  { id: 'lessons', label: 'Dersler', href: './index.html#moduller', icon: ICONS.book },
  { id: 'playground', label: 'Kod', href: './playground.html', icon: ICONS.code },
  { id: 'exam', label: 'Sınav', href: './sinav.html', icon: ICONS.exam },
  { id: 'certificate', label: 'Sertifika', href: './sertifika.html', icon: ICONS.certificate },
];

let deferredPrompt = null;
let toastTimer = null;

function currentPage() {
  const file = location.pathname.split('/').pop() || 'index.html';
  if (file.startsWith('ders')) return 'lessons';
  if (file.startsWith('playground')) return 'playground';
  if (file.startsWith('sinav')) return 'exam';
  if (file.startsWith('sertifika')) return 'certificate';
  return 'home';
}

function applyTheme() {
  const theme = getTheme();
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f7fb' : '#0b1220');
  const btn = document.getElementById('theme-btn');
  if (btn) {
    btn.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
    btn.setAttribute('aria-label', theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç');
    btn.title = btn.getAttribute('aria-label');
  }
}

export function toast(message, type = 'info', timeout = 3200) {
  let box = document.getElementById('toast');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toast';
    document.body.appendChild(box);
  }
  box.className = `toast toast--${type} is-visible`;
  box.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('is-visible'), timeout);
}

function renderChrome() {
  const header = document.getElementById('site-header');
  if (header) {
    header.innerHTML = `
      <div class="header-inner container">
        <a class="brand" href="./index.html" aria-label="Python Akademi ana sayfa">
          <span class="brand-mark" aria-hidden="true">Py</span>
          <span class="brand-text"><strong>Python Akademi</strong><small>sıfırdan ileriye</small></span>
        </a>
        <div class="header-actions">
          <button id="install-btn" class="icon-btn" type="button" hidden aria-label="Uygulamayı kur" title="Uygulamayı kur">${ICONS.install}</button>
          <button id="theme-btn" class="icon-btn" type="button" aria-label="Temayı değiştir">${ICONS.sun}</button>
          <button id="settings-btn" class="icon-btn" type="button" aria-label="Ayarlar" title="Ayarlar">${ICONS.settings}</button>
        </div>
      </div>`;
  }

  const nav = document.getElementById('site-nav');
  if (nav) {
    const page = currentPage();
    nav.innerHTML = `<div class="bottom-nav-inner">${NAV.map(
      (item) => `<a class="nav-item${item.id === page ? ' is-active' : ''}" href="${item.href}" ${item.id === page ? 'aria-current="page"' : ''}>
        ${item.icon}<span>${item.label}</span></a>`,
    ).join('')}</div>`;
  }

  const settingsBtn = document.getElementById('settings-btn');
  if (settingsBtn) settingsBtn.addEventListener('click', openSettings);
  const themeBtn = document.getElementById('theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      setTheme(getTheme() === 'dark' ? 'light' : 'dark');
      applyTheme();
    });
  }
  const installBtn = document.getElementById('install-btn');
  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') toast('Python Akademi kuruluyor…', 'success');
      deferredPrompt = null;
      installBtn.hidden = true;
    });
  }
  applyTheme();
}

function settingsMarkup() {
  return `
    <dialog id="settings-dialog" class="dialog">
      <div class="dialog-card">
        <div class="dialog-head">
          <h2>Ayarlar</h2>
          <button class="icon-btn" type="button" data-close-dialog aria-label="Kapat">✕</button>
        </div>
        <div class="field">
          <label for="theme-select">Tema</label>
          <select id="theme-select" class="input">
            <option value="dark">Koyu</option>
            <option value="light">Açık</option>
          </select>
        </div>
        <div class="settings-actions">
          <button type="button" class="btn btn--ghost" id="export-btn">Yedeği indir</button>
          <label class="btn btn--ghost file-btn">Yedek yükle<input id="import-input" type="file" accept="application/json,.json" hidden></label>
          <button type="button" class="btn btn--danger" id="reset-btn">İlerlemeyi sıfırla</button>
        </div>
        <p class="muted small">İlerlemen bu cihazda saklanır. Tarayıcı verilerini temizlersen yedekten geri yükleyebilirsin.</p>
        <div class="settings-foot">
          <span class="badge badge--soft">Python Akademi v1.0</span>
          <span class="muted small">Pyodide · CPython 3.14</span>
        </div>
      </div>
    </dialog>`;
}

function closeSettings(dialog) {
  if (typeof dialog.close === 'function') {
    dialog.close();
  } else {
    dialog.removeAttribute('open');
    dialog.classList.remove('is-fallback');
  }
}

function openSettings() {
  let dialog = document.getElementById('settings-dialog');
  if (!dialog) {
    document.body.insertAdjacentHTML('beforeend', settingsMarkup());
    dialog = document.getElementById('settings-dialog');
    const select = dialog.querySelector('#theme-select');
    select.value = getTheme();
    select.addEventListener('change', () => {
      setTheme(select.value);
      applyTheme();
    });
    dialog.querySelector('[data-close-dialog]').addEventListener('click', () => closeSettings(dialog));
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeSettings(dialog);
    });
    dialog.querySelector('#export-btn').addEventListener('click', () => {
      downloadFile(`python-akademi-yedek-${new Date().toISOString().slice(0, 10)}.json`, exportProgress());
      toast('Yedek indirildi.', 'success');
    });
    dialog.querySelector('#import-input').addEventListener('change', async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        if (!confirm('Mevcut ilerlemen yedekteki verilerle değiştirilecek. Devam edilsin mi?')) return;
        importProgress(text);
        toast('Yedek geri yüklendi.', 'success');
        setTimeout(() => location.reload(), 700);
      } catch (error) {
        toast(error.message || 'Yedek yüklenemedi.', 'error');
      }
    });
    dialog.querySelector('#reset-btn').addEventListener('click', () => {
      if (!confirm('Tüm ilerlemen, XP ve rozetlerin silinecek. Emin misin?')) return;
      resetProgress();
      toast('İlerleme sıfırlandı.', 'success');
      setTimeout(() => location.reload(), 600);
    });
  }
  if (dialog.open) return;
  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
    dialog.classList.add('is-fallback');
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol === 'file:') return;
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    try {
      if (sessionStorage.getItem('pyakademi.reloaded') === '1') return;
      sessionStorage.setItem('pyakademi.reloaded', '1');
    } catch {
      // oturum depolaması yoksa yine de yenile
    }
    location.reload();
  });
  navigator.serviceWorker
    .register('./service-worker.js')
    .then((registration) => {
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            toast('Yeni sürüm hazır. Sayfa yenileniyor…', 'info', 4000);
          }
        });
      });
    })
    .catch(() => {
      // Service worker desteklenmiyorsa uygulama yine çalışır.
    });
}

function initInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    const btn = document.getElementById('install-btn');
    if (btn) btn.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    const btn = document.getElementById('install-btn');
    if (btn) btn.hidden = true;
    toast('Python Akademi cihazına kuruldu 🐍', 'success');
  });
  if (window.matchMedia('(display-mode: standalone)').matches) {
    const btn = document.getElementById('install-btn');
    if (btn) btn.hidden = true;
  }
}

export function initChrome() {
  renderChrome();
  initInstallPrompt();
  registerServiceWorker();
}

export { ICONS, getState };
initChrome();
