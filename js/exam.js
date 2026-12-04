import './app.js';
import { toast } from './app.js';
import { buildExam, TOTAL_LESSONS, TOTAL_MODULES } from './data/index.js';
import { getStats, getExam, setExamResult } from './progress.js';
import { escapeHtml, formatDate } from './utils.js';

const root = document.getElementById('exam-root');
const PASS_SCORE = 70;
const QUESTION_COUNT = 25;
const DURATION = 30 * 60;
const REQUIRED_PERCENT = 80;

const stats = getStats(TOTAL_LESSONS, TOTAL_MODULES);
const exam = getExam();

let questions = [];
let answers = [];
let current = 0;
let remaining = DURATION;
let timerId = null;
let active = false;

function beforeUnload(event) {
  if (!active) return;
  event.preventDefault();
  event.returnValue = '';
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderLocked() {
  root.innerHTML = `
    <div class="locked-card">
      <div class="module-icon">🔒</div>
      <h1>Final sınavı kilitli</h1>
      <p class="muted">Sınava girmek için derslerin en az %${REQUIRED_PERCENT}’ini tamamlamalısın.</p>
      <div class="side-progress" style="margin-top:18px"><span>${stats.completed}/${TOTAL_LESSONS} ders</span><span>${stats.percent}%</span></div>
      <div class="progress" style="margin-bottom:18px"><span style="width:${stats.percent}%"></span></div>
      <a class="btn btn--accent" href="./index.html#moduller">Derslere devam et</a>
    </div>`;
}

function renderIntro() {
  const latest = getExam();
  const best = latest.best || 0;
  const passed = latest.passed;
  root.innerHTML = `
    <div class="exam-topbar">
      <span class="badge">Final Sınavı</span>
      <span class="badge badge--soft">${QUESTION_COUNT} soru · 30 dk</span>
    </div>
    <div class="exam-card">
      <div class="module-icon" style="margin-bottom:12px">🎯</div>
      <h1>Python Akademi Final Sınavı</h1>
      <p class="muted">Tüm modüllerden karışık ${QUESTION_COUNT} soru. Geçme notu <strong style="color:var(--accent)">%${PASS_SCORE}</strong> (${Math.ceil((PASS_SCORE / 100) * QUESTION_COUNT)} doğru).</p>
      <div class="stats-grid" style="margin:18px 0">
        <div class="stat"><span class="stat-label">En iyi skor</span><span class="stat-value">${best}%</span></div>
        <div class="stat"><span class="stat-label">Durum</span><span class="stat-value" style="font-size:.95rem">${passed ? 'Geçildi ✓' : best ? 'Tekrar dene' : 'Henüz girilmedi'}</span></div>
        <div class="stat"><span class="stat-label">Ders</span><span class="stat-value">${stats.completed}/${TOTAL_LESSONS}</span></div>
        <div class="stat"><span class="stat-label">Son sınav</span><span class="stat-value" style="font-size:.8rem">${latest.date ? formatDate(latest.date) : '—'}</span></div>
      </div>
      <div class="callout callout--info" style="margin-bottom:18px">
        <strong>Bilgi:</strong> Sınav sırasında sayfadan ayrılmamaya çalış. Süre bitince otomatik gönderilir. Cevaplarını istediğin zaman değiştirebilirsin.
      </div>
      <button class="btn btn--accent btn--block" id="exam-start">Sınavı başlat</button>
      ${passed ? '<p class="small muted" style="text-align:center;margin-top:10px"><a href="./sertifika.html">Sertifikanı görüntüle →</a></p>' : ''}
    </div>`;
  document.getElementById('exam-start')?.addEventListener('click', startExam);
}

function renderQuestion() {
  const question = questions[current];
  const answered = answers.filter((answer) => answer !== null).length;
  root.innerHTML = `
    <div class="exam-topbar">
      <span class="badge">Soru ${current + 1}/${questions.length}</span>
      <span class="timer" id="timer">${formatTime(remaining)}</span>
      <span class="badge badge--soft">${answered} cevaplandı</span>
    </div>
    <div class="exam-card">
      <div class="exam-qnum">${escapeHtml(question.moduleTitle)} · ${escapeHtml(question.lessonTitle)}</div>
      <h2>${escapeHtml(question.q)}</h2>
      <div class="exam-options">
        ${question.options
          .map(
            (option, index) => `<label class="exam-option ${answers[current] === index ? 'is-selected' : ''}">
              <input type="radio" name="exam-option" value="${index}" ${answers[current] === index ? 'checked' : ''}>
              <span>${escapeHtml(option)}</span>
            </label>`,
          )
          .join('')}
      </div>
      <div class="exam-nav">
        <button class="btn btn--ghost" id="exam-prev" ${current === 0 ? 'disabled' : ''}>← Önceki</button>
        <button class="btn" id="exam-next" ${current === questions.length - 1 ? 'disabled' : ''}>Sonraki →</button>
      </div>
    </div>
    <div class="exam-dots" aria-label="Soru listesi">
      ${questions
        .map(
          (_, index) => `<button class="exam-dot ${index === current ? 'is-current' : ''} ${answers[index] !== null ? 'is-answered' : ''}" data-jump="${index}" aria-label="Soru ${index + 1}">${index + 1}</button>`,
        )
        .join('')}
    </div>
    <button class="btn btn--accent btn--block" id="exam-finish">Sınavı bitir</button>`;

  root.querySelectorAll('input[name="exam-option"]').forEach((input) => {
    input.addEventListener('change', () => {
      answers[current] = Number(input.value);
      renderQuestion();
    });
  });
  document.getElementById('exam-prev')?.addEventListener('click', () => {
    if (current > 0) {
      current -= 1;
      renderQuestion();
    }
  });
  document.getElementById('exam-next')?.addEventListener('click', () => {
    if (current < questions.length - 1) {
      current += 1;
      renderQuestion();
    }
  });
  root.querySelectorAll('[data-jump]').forEach((button) => {
    button.addEventListener('click', () => {
      current = Number(button.dataset.jump);
      renderQuestion();
    });
  });
  document.getElementById('exam-finish')?.addEventListener('click', () => {
    const unanswered = answers.filter((answer) => answer === null).length;
    if (unanswered > 0 && !confirm(`${unanswered} soru cevaplanmadı. Yine de sınavı bitirmek istiyor musun?`)) return;
    submitExam();
  });
}

function startTimer() {
  clearInterval(timerId);
  timerId = setInterval(() => {
    remaining -= 1;
    const timer = document.getElementById('timer');
    if (timer) timer.textContent = formatTime(Math.max(0, remaining));
    if (remaining <= 0) {
      clearInterval(timerId);
      toast('Süre doldu, sınav otomatik gönderildi.', 'error', 5000);
      submitExam();
    }
  }, 1000);
}

function startExam() {
  questions = buildExam(QUESTION_COUNT);
  answers = new Array(questions.length).fill(null);
  current = 0;
  remaining = DURATION;
  active = true;
  window.addEventListener('beforeunload', beforeUnload);
  renderQuestion();
  startTimer();
}

function submitExam() {
  if (!active) return;
  active = false;
  clearInterval(timerId);
  window.removeEventListener('beforeunload', beforeUnload);

  const correct = questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0);
  const score = Math.round((correct / questions.length) * 100);
  const passed = score >= PASS_SCORE;
  setExamResult(score, questions.length);
  renderResult(score, correct, passed);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderResult(score, correct, passed) {
  const wrong = questions
    .map((question, index) => ({ question, index, given: answers[index] }))
    .filter((item) => item.given !== item.question.answer);

  root.innerHTML = `
    <div class="exam-card" style="text-align:center">
      <div class="module-icon" style="margin:0 auto 12px">${passed ? '🎓' : '📘'}</div>
      <span class="badge ${passed ? 'badge--success' : 'badge--soft'}">${passed ? 'Geçtin!' : 'Tekrar deneyebilirsin'}</span>
      <div class="result-score">${score}<small>%</small></div>
      <p class="muted">${correct}/${questions.length} doğru · Geçme notu %${PASS_SCORE}</p>
      ${passed
        ? `<p class="muted">Tebrikler! Sertifikanı görüntüleyip yazdırabilirsin.</p>
           <div class="task-actions" style="justify-content:center">
             <a class="btn btn--accent" href="./sertifika.html">🏅 Sertifikayı al</a>
             <a class="btn btn--ghost" href="./index.html">Ana sayfa</a>
           </div>`
        : `<p class="muted">Soruların açıklamalarını inceleyip tekrar dene. Derslere dönüp eksik konuları pekiştirebilirsin.</p>
           <div class="task-actions" style="justify-content:center">
             <button class="btn btn--accent" id="exam-retry">Tekrar dene</button>
             <a class="btn btn--ghost" href="./index.html#moduller">Derslere dön</a>
           </div>`}
    </div>
    ${wrong.length
      ? `<div class="exam-card" style="margin-top:16px">
          <h2>Yanlış / boş cevaplar (${wrong.length})</h2>
          <div class="review-list">
            ${wrong
              .map(
                (item) => `<div class="review-item is-wrong">
                  <strong>${item.index + 1}. ${escapeHtml(item.question.q)}</strong>
                  <div class="small muted">Senin cevabın: ${item.given === null ? '—' : escapeHtml(item.question.options[item.given])}</div>
                  <div class="small" style="color:var(--success)">Doğru cevap: ${escapeHtml(item.question.options[item.question.answer])}</div>
                  <div class="small muted" style="margin-top:4px">${escapeHtml(item.question.why)}</div>
                </div>`,
              )
              .join('')}
          </div>
        </div>`
      : `<div class="exam-card" style="margin-top:16px"><h2>Mükemmel! 🎉</h2><p class="muted">Hiç yanlışın yok. Tüm soruları doğru cevapladın.</p></div>`}
    <div style="margin-top:16px"><a class="btn btn--ghost btn--block" href="./index.html">← Ana sayfaya dön</a></div>`;

  document.getElementById('exam-retry')?.addEventListener('click', () => {
    remaining = DURATION;
    startExam();
  });
}

if (stats.percent < REQUIRED_PERCENT) {
  renderLocked();
} else {
  renderIntro();
}
