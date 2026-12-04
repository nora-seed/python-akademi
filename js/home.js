import './app.js';
import { MODULES, LEVELS, TOTAL_LESSONS, TOTAL_MODULES, getModuleLessons, getLesson } from './data/index.js';
import { getStats, getState, lessonStatus, isLessonComplete, getLastLesson } from './progress.js';
import { escapeHtml, debounce } from './utils.js';

const state = getState();
let activeLevel = 'all';
let query = '';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 6) return 'İyi geceler';
  if (hour < 12) return 'Günaydın';
  if (hour < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

function levelLabel(level) {
  return LEVELS.find((item) => item.id === level)?.label || level;
}

function nextLessonForModule(module) {
  const lessons = getModuleLessons(module.id);
  return lessons.find((lesson) => !lessonStatus(lesson.id).complete) || lessons[0];
}

function overallNextLesson() {
  const last = getLastLesson();
  if (last) {
    const lesson = getLesson(last);
    if (lesson && !isLessonComplete(lesson.id)) return lesson;
  }
  const all = MODULES.flatMap((module) => getModuleLessons(module.id));
  return all.find((lesson) => !lessonStatus(lesson.id).complete) || all[all.length - 1];
}

function moduleMatches(module) {
  if (activeLevel !== 'all' && module.level !== activeLevel) return false;
  if (!query) return true;
  const haystack = [
    module.title,
    module.description,
    levelLabel(module.level),
    ...module.lessons.map((lesson) => lesson.title),
  ]
    .join(' ')
    .toLocaleLowerCase('tr');
  return haystack.includes(query);
}

function renderModuleCard(module, index) {
  const lessons = getModuleLessons(module.id);
  const done = lessons.filter((lesson) => lessonStatus(lesson.id).complete).length;
  const percent = Math.round((done / lessons.length) * 100);
  const next = nextLessonForModule(module);
  const complete = done === lessons.length;
  return `
    <a class="module-card" href="./ders.html?id=${encodeURIComponent(next.id)}" aria-label="${escapeHtml(module.title)} modülü">
      <div class="module-top">
        <span class="module-icon" aria-hidden="true">${module.icon}</span>
        <span class="module-num">M${String(index + 1).padStart(2, '0')}</span>
      </div>
      <div>
        <span class="badge badge--soft">${escapeHtml(levelLabel(module.level))}</span>
        ${complete ? '<span class="badge badge--success">Tamamlandı</span>' : ''}
      </div>
      <h3>${escapeHtml(module.title)}</h3>
      <p>${escapeHtml(module.description)}</p>
      <div class="module-meta">
        <span>${done} / ${lessons.length} ders</span>
        <strong>${percent}%</strong>
      </div>
      <div class="progress progress--thin"><span style="width:${percent}%"></span></div>
    </a>`;
}

function renderModules() {
  const grid = document.getElementById('modules');
  const empty = document.getElementById('modules-empty');
  if (!grid) return;
  const filtered = MODULES.filter(moduleMatches);
  grid.innerHTML = filtered.map((module) => renderModuleCard(module, MODULES.indexOf(module))).join('');
  if (empty) empty.classList.toggle('hidden', filtered.length > 0);
}

function renderStats() {
  const stats = getStats(TOTAL_LESSONS, TOTAL_MODULES);
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = value;
  };
  set('stat-completed', `${stats.completed} <small>/ ${TOTAL_LESSONS} ders</small>`);
  set('stat-xp', String(stats.xp));
  set('stat-streak', `${stats.streak} <small>gün</small>`);
  set('stat-level', `${stats.level} <small>${stats.levelXp}/100 XP</small>`);

  const greetingEl = document.getElementById('greeting');
  if (greetingEl) greetingEl.textContent = greeting();

  const sub = document.getElementById('hero-sub');
  if (sub) {
    if (stats.completed === 0) {
      sub.textContent =
        'Sıfırdan ileri seviyeye, tarayıcıda gerçek Python. Kısa dersler, testli görevler ve final sınavıyla öğren.';
    } else if (stats.completed >= TOTAL_LESSONS) {
      sub.textContent = 'Tüm dersleri bitirdin! Şimdi final sınavına girip sertifikanı alabilirsin. 🎓';
    } else {
      sub.textContent = `${TOTAL_LESSONS} dersin ${stats.completed} tanesini tamamladın. Serini bozmadan devam et!`;
    }
  }

  const cta = document.getElementById('hero-cta');
  if (cta) {
    const next = overallNextLesson();
    if (stats.completed >= TOTAL_LESSONS) {
      cta.textContent = 'Final sınavına gir';
      cta.href = './sinav.html';
    } else {
      cta.textContent = stats.completed > 0 ? 'Devam et' : 'Öğrenmeye başla';
      cta.href = next ? `./ders.html?id=${encodeURIComponent(next.id)}` : '#moduller';
    }
  }
}

function renderContinue() {
  const section = document.getElementById('continue-section');
  const card = document.getElementById('continue-card');
  const sub = document.getElementById('continue-sub');
  if (!section || !card) return;

  const next = overallNextLesson();
  if (!next) {
    section.hidden = true;
    return;
  }
  const status = lessonStatus(next.id);
  const completed = getStats(TOTAL_LESSONS, TOTAL_MODULES).completed;

  section.hidden = false;
  if (sub) {
    sub.textContent =
      completed >= TOTAL_LESSONS
        ? 'Tüm dersler tamam. Sınav ve sertifika seni bekliyor.'
        : 'Bir sonraki ders seni bekliyor.';
  }
  const allDone = completed >= TOTAL_LESSONS;
  card.innerHTML = `
    <div class="continue-card">
      <span class="continue-icon" aria-hidden="true">${allDone ? '🎓' : next.moduleIcon}</span>
      <div class="continue-body">
        <span class="badge badge--soft">${escapeHtml(levelLabel(next.level))} · ${escapeHtml(next.moduleTitle)}</span>
        <h3>${allDone ? 'Final sınavına hazır mısın?' : escapeHtml(next.title)}</h3>
        <p>${allDone ? '25 soru, 30 dakika. %70 ile sertifikanı al.' : `${next.minutes} dk · ${status.taskDone ? 'Görev tamam' : 'Görev bekliyor'} · Quiz ${status.quizScore}/3`}</p>
      </div>
      <a class="btn ${allDone ? 'btn--accent' : ''}" href="${allDone ? './sinav.html' : `./ders.html?id=${encodeURIComponent(next.id)}`}">
        ${allDone ? 'Sınava başla' : 'Derse git'}
      </a>
    </div>`;
}

function bindFilters() {
  const search = document.getElementById('module-search');
  if (search) {
    search.addEventListener(
      'input',
      debounce(() => {
        query = search.value.trim().toLocaleLowerCase('tr');
        renderModules();
      }, 120),
    );
  }

  const filters = document.getElementById('level-filters');
  if (filters) {
    filters.addEventListener('click', (event) => {
      const button = event.target.closest('[data-level]');
      if (!button) return;
      activeLevel = button.dataset.level;
      filters.querySelectorAll('[data-level]').forEach((item) => {
        item.classList.toggle('is-active', item === button);
      });
      renderModules();
    });
  }
}

function init() {
  renderStats();
  renderContinue();
  renderModules();
  bindFilters();
}

init();
