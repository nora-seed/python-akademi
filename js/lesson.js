import './app.js';
import { toast } from './app.js';
import {
  getLesson,
  getModule,
  getModuleLessons,
  getNextLesson,
  getPrevLesson,
  getFirstLesson,
  MODULES,
  TOTAL_LESSONS,
} from './data/index.js';
import { runner } from './runner.js';
import {
  getLessonProgress,
  markTaskDone,
  setQuizScore,
  completeLesson,
  setLastLesson,
  lessonStatus,
  getStats,
} from './progress.js';
import { createEditor } from './editor.js';
import { escapeHtml, normalizeOutput, pluralTr } from './utils.js';

const root = document.getElementById('lesson-root');
const params = new URLSearchParams(location.search);
const requestedId = params.get('id');

let editor = null;
let quizChecked = false;
let lesson = requestedId ? getLesson(requestedId) : getFirstLesson();

if (!lesson) {
  root.innerHTML = `
    <div class="locked-card">
      <div class="module-icon">🔍</div>
      <h1>Ders bulunamadı</h1>
      <p class="muted">“${escapeHtml(requestedId || '')}” numaralı bir ders yok. Modül listesinden devam edebilirsin.</p>
      <a class="btn" href="./index.html#moduller">Derslere dön</a>
    </div>`;
} else {
  initLesson();
}

function levelLabel(level) {
  return level === 'baslangic' ? 'Başlangıç' : level === 'orta' ? 'Orta' : 'İleri';
}

function highlight(code) {
  if (window.Prism?.languages?.python) {
    return window.Prism.highlight(code, window.Prism.languages.python, 'python');
  }
  return escapeHtml(code);
}

function renderSection(section, index) {
  if (section.type === 'p') {
    return `<div class="section-block">${section.html}</div>`;
  }
  if (section.type === 'tip' || section.type === 'warn' || section.type === 'info') {
    const label = section.type === 'tip' ? 'İpucu' : section.type === 'warn' ? 'Dikkat' : 'Bilgi';
    return `<div class="callout callout--${section.type}"><strong>${label}:</strong> ${section.html}</div>`;
  }
  if (section.type === 'list') {
    return `<div class="section-block"><ul>${section.items.map((item) => `<li>${item}</li>`).join('')}</ul></div>`;
  }
  if (section.type === 'table') {
    return `<div class="section-block"><div style="overflow-x:auto"><table class="data-table">
      <thead><tr>${section.head.map((cell) => `<th>${cell}</th>`).join('')}</tr></thead>
      <tbody>${section.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div></div>`;
  }
  if (section.type === 'code') {
    const runnable = section.runnable !== false;
    return `<div class="code-block">
      <div class="code-head">
        <span class="code-lang">Python</span>
        <div class="code-actions">
          <button class="btn btn--ghost btn--sm" type="button" data-copy="${index}">Kopyala</button>
          ${runnable ? `<button class="btn btn--accent btn--sm" type="button" data-run="${index}">▶ Çalıştır</button>` : ''}
        </div>
      </div>
      <pre><code class="language-python">${highlight(section.code)}</code></pre>
      <div class="code-output" id="code-output-${index}"><span class="out-label">Çıktı</span><span class="out-body"></span></div>
    </div>`;
  }
  return '';
}

function renderTask(task) {
  return `<section class="task-card" id="gorev">
    <div class="task-head">
      <h2>✍️ Görev</h2>
      <p>${task.prompt}</p>
    </div>
    <div class="task-body">
      <div class="editor-wrap">
        <div class="editor-toolbar">
          <span>main.py</span>
          <div class="actions"><button type="button" class="btn btn--ghost btn--sm" id="task-reset">Başlangıca dön</button></div>
        </div>
        <div id="task-editor" class="editor" spellcheck="false" aria-label="Görev kodu"></div>
      </div>
      <div class="stdin-row">
        <label for="task-stdin">Girdiler (input için, her satır bir değer)</label>
        <textarea id="task-stdin" class="input" rows="2" placeholder="Gerekmiyorsa boş bırak">${escapeHtml(task.stdin || '')}</textarea>
      </div>
      <div class="task-actions">
        <button type="button" class="btn btn--ghost" id="task-run">▶ Çalıştır</button>
        <button type="button" class="btn btn--accent" id="task-test">✓ Testleri çalıştır</button>
        <button type="button" class="btn btn--ghost" id="task-hint">💡 İpucu</button>
        <button type="button" class="btn btn--ghost" id="task-solution">Çözümü göster</button>
      </div>
      <div id="task-hint-box" class="hint-box hidden"></div>
      <div id="task-solution-box" class="solution-box hidden">
        <strong>Örnek çözüm</strong>
        <pre><code>${escapeHtml(task.solution)}</code></pre>
      </div>
      <div class="task-output">
        <div class="task-output-head"><span>Çıktı</span><span id="task-status">Bekliyor</span></div>
        <pre id="task-output-pre">Testleri çalıştırınca sonuç burada görünecek.</pre>
      </div>
      <div id="test-list" class="test-list"></div>
    </div>
  </section>`;
}

function renderQuiz(quiz, savedScore) {
  return `<section class="quiz-card" id="quiz">
    <div class="quiz-head">
      <h2>🧠 Mini Quiz</h2>
      <p>${quiz.length} soru · Dersi tamamlamak için en az 2 doğru cevap gerekli. ${savedScore ? `En iyi: ${savedScore}/${quiz.length}` : ''}</p>
    </div>
    <div class="quiz-body">
      ${quiz
        .map(
          (question, qi) => `<div class="quiz-question" data-q="${qi}">
            <h3>${qi + 1}. ${escapeHtml(question.q)}</h3>
            <div class="quiz-options">
              ${question.options
                .map(
                  (option, oi) => `<label class="quiz-option" data-opt="${oi}">
                    <input type="radio" name="quiz-${qi}" value="${oi}">
                    <span>${escapeHtml(option)}</span>
                  </label>`,
                )
                .join('')}
            </div>
            <div class="quiz-why hidden" id="why-${qi}">${escapeHtml(question.why)}</div>
          </div>`,
        )
        .join('')}
      <div class="quiz-footer">
        <span class="quiz-score" id="quiz-score">Henüz kontrol edilmedi.</span>
        <button type="button" class="btn btn--accent" id="quiz-check">Cevapları kontrol et</button>
      </div>
    </div>
  </section>`;
}

function sidebarMarkup() {
  const module = getModule(lesson.moduleId);
  const lessons = getModuleLessons(module.id);
  const done = lessons.filter((item) => lessonStatus(item.id).complete).length;
  const percent = Math.round((done / lessons.length) * 100);
  return `
    <div class="side-card">
      <h3>${escapeHtml(module.title)}</h3>
      <div class="side-progress"><span>${done}/${lessons.length} ders</span><span>${percent}%</span></div>
      <div class="progress progress--thin"><span style="width:${percent}%"></span></div>
      <ul class="lesson-list">
        ${lessons
          .map((item) => {
            const status = lessonStatus(item.id);
            return `<li><a href="./ders.html?id=${encodeURIComponent(item.id)}" class="${item.id === lesson.id ? 'is-current' : ''} ${status.complete ? 'is-done' : ''}">
              <span class="dot">✓</span><span>${escapeHtml(item.title)}</span>
            </a></li>`;
          })
          .join('')}
      </ul>
    </div>
    <div class="side-card">
      <h3>Nasıl çalışır?</h3>
      <p class="small muted" style="margin-bottom:8px">Görev testlerini geç ve quizden en az 2 doğru al. Ders tamamlanınca <strong style="color:var(--accent)">+20 XP</strong> kazanırsın.</p>
      <p class="small muted" style="margin:0">Kodun bu cihazda saklanır. Python ilk çalıştırmada yüklenir (~12 MB), sonra offline çalışır.</p>
    </div>`;
}

function completionMarkup() {
  const status = lessonStatus(lesson.id);
  const quizOk = status.quizScore >= 2;
  const complete = status.complete || (status.taskDone && quizOk);
  if (complete) {
    const next = getNextLesson(lesson.id);
    return `<div class="completion-banner">
      <div>
        <h3>🎉 Ders tamamlandı!</h3>
        <p>Görev ve quiz tamam. ${next ? 'Sıradaki derse geçebilirsin.' : 'Tüm dersleri bitirdin, final sınavına hazırsın!'}</p>
      </div>
      <a class="btn btn--accent" href="${next ? `./ders.html?id=${encodeURIComponent(next.id)}` : './sinav.html'}">${next ? 'Sıradaki ders' : 'Final sınavı'}</a>
    </div>`;
  }
  return `<div class="completion-banner" style="border-color:var(--border);background:var(--surface)">
    <div>
      <h3>Tamamlamak için</h3>
      <p>${status.taskDone ? '✅ Görev testleri geçti' : '⬜ Görev testlerini geç'} · ${quizOk ? `✅ Quiz ${status.quizScore}/3` : `⬜ Quiz en az 2/3 (şu an ${status.quizScore}/3)`}</p>
    </div>
  </div>`;
}

function confetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);
  const colors = ['#ffd43b', '#4b8bbe', '#34d399', '#fb7185', '#c792ea'];
  const pieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * window.innerHeight * 0.4,
    w: 5 + Math.random() * 6,
    h: 4 + Math.random() * 5,
    vx: -1 + Math.random() * 2,
    vy: 2 + Math.random() * 4,
    rot: Math.random() * Math.PI,
    vr: -0.12 + Math.random() * 0.24,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    frame += 1;
    if (frame < 200) requestAnimationFrame(draw);
    else canvas.remove();
  }
  requestAnimationFrame(draw);
}

function updateSidebar() {
  const sidebar = document.getElementById('lesson-sidebar');
  if (sidebar) sidebar.innerHTML = sidebarMarkup();
  const completion = document.getElementById('completion');
  if (completion) completion.innerHTML = completionMarkup();
}

function refreshCompletion() {
  const status = lessonStatus(lesson.id);
  const ready = status.taskDone && status.quizScore >= 2;
  if (ready) {
    const newly = completeLesson(lesson.id);
    if (newly) {
      toast('Ders tamamlandı! +20 XP 🎉', 'success');
      confetti();
    }
  }
  updateSidebar();
}

function appendOutput(element, text, isError = false) {
  if (!element) return;
  element.classList.add('is-visible');
  element.classList.toggle('is-error', isError);
  const body = element.querySelector('.out-body');
  if (body) body.textContent += text;
  else element.textContent += text;
}

function setTaskOutput(text, isError = false) {
  const pre = document.getElementById('task-output-pre');
  if (!pre) return;
  pre.textContent = text;
  pre.classList.toggle('is-error', isError);
}

function setTaskStatus(text) {
  const el = document.getElementById('task-status');
  if (el) el.textContent = text;
}

function renderTests(results) {
  const list = document.getElementById('test-list');
  if (!list) return;
  list.innerHTML = results
    .map(
      (test) => `<div class="test-item ${test.pass ? 'is-pass' : 'is-fail'}">
        <span class="test-icon">${test.pass ? '✓' : '!'}</span>
        <div><strong>${escapeHtml(test.name)}</strong>${test.error ? `<code>${escapeHtml(test.error)}</code>` : ''}</div>
      </div>`,
    )
    .join('');
}

function runSnippet(section, index) {
  const output = document.getElementById(`code-output-${index}`);
  if (!output) return;
  output.classList.add('is-visible');
  output.classList.remove('is-error');
  const body = output.querySelector('.out-body');
  if (body) body.textContent = '';
  const button = document.querySelector(`[data-run="${index}"]`);
  if (button) {
    button.disabled = true;
    button.textContent = 'Çalışıyor…';
  }
  setTaskStatus('Python yükleniyor…');

  runner
    .run(section.code, {
      stdin: section.stdin || '',
      timeout: 12000,
      onStream: (stream, text) => appendOutput(output, text, stream === 'stderr'),
    })
    .then((result) => {
      if (result.error) {
        appendOutput(output, result.error, true);
      } else if (result.result) {
        appendOutput(output, `${result.result}\n`);
      }
      if (!body?.textContent && !result.error && !result.result) {
        appendOutput(output, 'Kod başarıyla çalıştı ama ekrana bir şey yazdırmadı. Çıktı için print(...) kullan.\n');
      }
    })
    .catch((error) => {
      appendOutput(output, error.message || 'Çalıştırma hatası.', true);
    })
    .finally(() => {
      if (button) {
        button.disabled = false;
        button.textContent = '▶ Çalıştır';
      }
      setTaskStatus('Bekliyor');
    });
}

function initTask() {
  const task = lesson.task;
  const draftKey = `pyakademi.draft.${lesson.id}`;
  let draft = null;
  try {
    draft = localStorage.getItem(draftKey);
  } catch {
    draft = null;
  }
  const editorEl = document.getElementById('task-editor');
  if (editorEl) {
    editor = createEditor(editorEl, draft ?? task.starter, {
      onChange: (code) => {
        try {
          localStorage.setItem(draftKey, code);
        } catch {
          // yoksay
        }
      },
    });
  }

  const hintBox = document.getElementById('task-hint-box');
  const solutionBox = document.getElementById('task-solution-box');
  document.getElementById('task-hint')?.addEventListener('click', () => {
    hintBox.textContent = task.hint || 'Bu görev için ipucu yok.';
    hintBox.classList.toggle('hidden');
  });
  document.getElementById('task-solution')?.addEventListener('click', () => {
    solutionBox.classList.toggle('hidden');
  });
  document.getElementById('task-reset')?.addEventListener('click', () => {
    if (!confirm('Kodu başlangıç haline döndürmek istediğine emin misin?')) return;
    editor?.setCode(task.starter);
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // yoksay
    }
  });

  const stdinEl = document.getElementById('task-stdin');
  const getStdin = () => stdinEl?.value || '';

  document.getElementById('task-run')?.addEventListener('click', async () => {
    const button = document.getElementById('task-run');
    button.disabled = true;
    button.textContent = 'Çalışıyor…';
    setTaskOutput('Çalışıyor…');
    setTaskStatus('Çalışıyor');
    document.getElementById('test-list').innerHTML = '';
    try {
      const result = await runner.run(editor?.getCode() || '', {
        stdin: getStdin(),
        timeout: 12000,
        onStream: (stream, text) => {
          if (stream === 'stderr') setTaskOutput(text, true);
        },
      });
      if (result.error) {
        setTaskOutput(result.error, true);
        setTaskStatus('Hata');
      } else {
        const text = result.stdout || result.result
          || 'Kod başarıyla çalıştı ama ekrana bir şey yazdırmadı. Çıktı için print(...) kullan.';
        setTaskOutput(text);
        setTaskStatus('Tamamlandı');
      }
    } catch (error) {
      setTaskOutput(error.message || 'Çalıştırma hatası.', true);
      setTaskStatus('Hata');
    } finally {
      button.disabled = false;
      button.textContent = '▶ Çalıştır';
    }
  });

  document.getElementById('task-test')?.addEventListener('click', async () => {
    const button = document.getElementById('task-test');
    button.disabled = true;
    button.textContent = 'Test ediliyor…';
    setTaskOutput('Kod çalıştırılıyor ve testler kontrol ediliyor…');
    setTaskStatus('Test ediliyor');
    document.getElementById('test-list').innerHTML = '';

    try {
      const result = await runner.run(editor?.getCode() || '', {
        stdin: getStdin(),
        tests: task.checks || [],
        timeout: 12000,
      });

      const results = [...(result.tests || [])];
      if (task.expected) {
        const actual = normalizeOutput(result.stdout);
        const expected = normalizeOutput(task.expected);
        const pass = actual === expected;
        results.push({
          name: 'Beklenen çıktı',
          pass,
          error: pass ? '' : `Beklenen:\n${expected}\n\nGelen:\n${actual}`,
        });
      }

      if (result.error) {
        setTaskOutput(result.error, true);
        setTaskStatus('Hata');
        renderTests([
          {
            name: 'Kod çalıştırma',
            pass: false,
            error: result.error,
          },
        ]);
        return;
      }

      setTaskOutput(result.stdout || '(Kod çıktı üretmedi. Test sonuçları aşağıda.)');
      renderTests(results);
      const passed = results.length > 0 && results.every((test) => test.pass);
      if (passed) {
        const first = markTaskDone(lesson.id, true);
        setTaskStatus('Tüm testler geçti ✓');
        if (first) toast('Görev tamamlandı! +10 XP', 'success');
        refreshCompletion();
      } else {
        setTaskStatus(`${results.filter((test) => test.pass).length}/${results.length} test geçti`);
        toast('Bazı testler geçmedi. Hata mesajlarını incele.', 'error');
      }
    } catch (error) {
      setTaskOutput(error.message || 'Test çalıştırma hatası.', true);
      setTaskStatus('Hata');
      renderTests([{ name: 'Çalıştırma', pass: false, error: error.message || 'Bilinmeyen hata' }]);
    } finally {
      button.disabled = false;
      button.textContent = '✓ Testleri çalıştır';
    }
  });
}

function initQuiz() {
  const quiz = lesson.quiz;
  const check = document.getElementById('quiz-check');
  const scoreEl = document.getElementById('quiz-score');
  if (!check) return;

  check.addEventListener('click', () => {
    let score = 0;
    quiz.forEach((question, qi) => {
      const options = document.querySelectorAll(`.quiz-question[data-q="${qi}"] .quiz-option`);
      const selected = document.querySelector(`input[name="quiz-${qi}"]:checked`);
      const selectedIndex = selected ? Number(selected.value) : -1;
      options.forEach((option, oi) => {
        option.classList.remove('is-correct', 'is-wrong', 'is-selected');
        if (oi === question.answer) option.classList.add('is-correct');
        if (oi === selectedIndex && oi !== question.answer) option.classList.add('is-wrong');
        if (oi === selectedIndex) option.classList.add('is-selected');
      });
      document.getElementById(`why-${qi}`)?.classList.remove('hidden');
      if (selectedIndex === question.answer) score += 1;
    });

    setQuizScore(lesson.id, score, quiz.length);
    if (scoreEl) {
      scoreEl.innerHTML = `Sonuç: <strong>${score}/${quiz.length}</strong> · ${score >= 2 ? 'Ders için yeterli ✓' : 'En az 2 doğru gerekli'}`;
    }
    quizChecked = true;
    if (score >= 2) {
      toast(`Quiz ${score}/${quiz.length} — harika!`, 'success');
    } else {
      toast(`Quiz ${score}/${quiz.length}. Açıklamaları okuyup tekrar dene.`, 'error');
    }
    refreshCompletion();
  });
}

function initLesson() {
  setLastLesson(lesson.id);
  const module = getModule(lesson.moduleId);
  const moduleLessons = getModuleLessons(module.id);
  const position = moduleLessons.findIndex((item) => item.id === lesson.id) + 1;
  const status = getLessonProgress(lesson.id);
  const stats = getStats(TOTAL_LESSONS, 12);
  const prev = getPrevLesson(lesson.id);
  const next = getNextLesson(lesson.id);
  const modulePercent = Math.round(
    (moduleLessons.filter((item) => lessonStatus(item.id).complete).length / moduleLessons.length) * 100,
  );

  document.title = `${lesson.title} — Python Akademi`;
  root.innerHTML = `
    <div class="breadcrumb">
      <a href="./index.html">Ana sayfa</a><span>/</span>
      <a href="./index.html#moduller">Modüller</a><span>/</span>
      <span>${escapeHtml(module.title)}</span>
    </div>

    <header class="lesson-header">
      <div class="lesson-meta">
        <span class="badge">${escapeHtml(levelLabel(module.level))}</span>
        <span>M${String(MODULES.indexOf(module) + 1).padStart(2, '0')} · Ders ${position}/${moduleLessons.length}</span>
        <span>⏱ ${lesson.minutes} dk</span>
        <span>⚡ ${stats.xp} XP</span>
      </div>
      <h1>${escapeHtml(lesson.title)}</h1>
      <div class="lesson-goal"><strong>Hedef:</strong> ${lesson.goal}</div>
      <div class="side-progress" style="margin-top:14px"><span>Modül ilerlemesi</span><span>${modulePercent}%</span></div>
      <div class="progress"><span style="width:${modulePercent}%"></span></div>
    </header>

    <div class="lesson-layout">
      <div class="lesson-content">
        ${lesson.sections.map(renderSection).join('')}
        ${renderTask(lesson.task)}
        ${renderQuiz(lesson.quiz, status.quizScore)}
        <div id="completion">${completionMarkup()}</div>
        <div class="lesson-pager">
          ${prev ? `<a class="btn btn--ghost" href="./ders.html?id=${encodeURIComponent(prev.id)}">← ${escapeHtml(prev.title)}</a>` : '<span></span>'}
          ${next ? `<a class="btn ${status.complete ? 'btn--accent' : ''}" href="./ders.html?id=${encodeURIComponent(next.id)}">${escapeHtml(next.title)} →</a>` : '<a class="btn btn--accent" href="./sinav.html">Final sınavı →</a>'}
        </div>
      </div>
      <aside class="lesson-sidebar" id="lesson-sidebar">${sidebarMarkup()}</aside>
    </div>`;

  // Kod örnekleri: kopyala / çalıştır
  root.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const section = lesson.sections[Number(button.dataset.copy)];
      try {
        await navigator.clipboard.writeText(section.code);
        toast('Kod kopyalandı.', 'success', 1600);
      } catch {
        toast('Kopyalama başarısız oldu.', 'error');
      }
    });
  });
  root.querySelectorAll('[data-run]').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.run);
      runSnippet(lesson.sections[index], index);
    });
  });

  runner.onStatus = (state, version) => {
    if (state === 'loading') toast('Python yükleniyor… (ilk seferde ~12 MB)', 'info', 5000);
    if (state === 'ready') toast(`Python hazır${version ? ` (${version})` : ''}`, 'success', 2200);
    if (state === 'error') toast('Python yüklenemedi. İnternet bağlantısını kontrol et.', 'error', 6000);
  };

  initTask();
  initQuiz();
  if (status.taskDone && status.quizScore >= 2) completeLesson(lesson.id);
  updateSidebar();

  if (lessonStatus(lesson.id).complete) {
    // Daha önce tamamlandıysa sessizce kutla.
    setTimeout(() => {
      const banner = document.querySelector('.completion-banner');
      if (banner) banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 300);
  }
}
