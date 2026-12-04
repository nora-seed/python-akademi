import './app.js';
import { toast } from './app.js';
import { TOTAL_LESSONS, TOTAL_MODULES } from './data/index.js';
import { getExam, getCertificateName, setCertificateName, getStats } from './progress.js';
import { escapeHtml, formatDate, hashString } from './utils.js';

const root = document.getElementById('certificate-root');
const exam = getExam();
const stats = getStats(TOTAL_LESSONS, TOTAL_MODULES);
let name = getCertificateName();

function renderLocked() {
  root.innerHTML = `
    <div class="locked-card">
      <div class="module-icon">🏅</div>
      <h1>Sertifika henüz kilitli</h1>
      <p class="muted">Sertifikayı almak için final sınavından en az %70 almalısın.</p>
      <p class="small muted">En iyi skorun: <strong style="color:var(--accent)">${exam.best || 0}%</strong> · Tamamlanan ders: ${stats.completed}/${TOTAL_LESSONS}</p>
      <a class="btn btn--accent" href="./sinav.html">Final sınavına gir</a>
    </div>`;
}

function certificateCode() {
  return `PYA-${hashString(`${name}|${exam.date || ''}|${exam.best || 0}`)}`;
}

function renderNameForm() {
  root.innerHTML = `
    <div class="locked-card">
      <div class="module-icon">✍️</div>
      <h1>Sertifikanı hazırla</h1>
      <p class="muted">Sertifikada görünecek adını yaz. Bu bilgi yalnızca bu cihazda saklanır.</p>
      <form class="cert-form" id="cert-name-form">
        <input class="input" id="cert-name-input" type="text" maxlength="60" placeholder="Adın ve soyadın" required autocomplete="name">
        <button class="btn btn--accent" type="submit">Oluştur</button>
      </form>
    </div>`;
  const input = document.getElementById('cert-name-input');
  const form = document.getElementById('cert-name-form');
  input?.focus();
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (value.length < 2) {
      toast('Lütfen geçerli bir ad yaz.', 'error');
      return;
    }
    setCertificateName(value);
    name = value;
    toast('Sertifikan hazır! 🎉', 'success');
    renderCertificate();
  });
}

function renderCertificate() {
  const date = exam.date || new Date().toISOString();
  root.innerHTML = `
    <div class="certificate" id="certificate">
      <div class="cert-seal" aria-hidden="true">Py</div>
      <div class="cert-kicker">Python Akademi</div>
      <h1>Başarı Sertifikası</h1>
      <p class="cert-sub">Bu belge aşağıdaki kişiye verilmiştir</p>
      <div class="cert-name">${escapeHtml(name)}</div>
      <p class="cert-text">
        ${escapeHtml(name)}, Python Akademi’nin 12 modül ve ${TOTAL_LESSONS} dersten oluşan
        “Sıfırdan İleriye Python” programını tamamlayarak final sınavında
        <strong>%${exam.best || 0}</strong> başarı göstermiştir.
      </p>
      <div class="cert-meta">
        <div>Tarih<strong>${formatDate(date)}</strong></div>
        <div>Final skoru<strong>%${exam.best || 0}</strong></div>
        <div>Doğrulama kodu<strong class="cert-code">${certificateCode()}</strong></div>
      </div>
    </div>
    <div class="task-actions no-print" style="justify-content:center;margin-top:18px">
      <button class="btn btn--accent" type="button" id="cert-print">🖨 Yazdır / PDF</button>
      <button class="btn btn--ghost" type="button" id="cert-edit">İsmi değiştir</button>
      <a class="btn btn--ghost" href="./index.html">Ana sayfa</a>
    </div>
    <p class="small muted no-print" style="text-align:center;margin-top:10px">
      Sertifika bu cihazda oluşturulur; doğrulama kodu semboliktir.
    </p>`;

  document.getElementById('cert-print')?.addEventListener('click', () => window.print());
  document.getElementById('cert-edit')?.addEventListener('click', () => {
    setCertificateName('');
    name = '';
    renderNameForm();
  });
}

if (!exam.passed) {
  renderLocked();
} else if (!name) {
  renderNameForm();
} else {
  renderCertificate();
}
