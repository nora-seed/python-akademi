import { todayKey } from './utils.js';

const STORAGE_KEY = 'pyakademi.v1';

const DEFAULT_STATE = {
  v: 1,
  lessons: {},
  xp: 0,
  streak: { last: null, days: 0 },
  lastLesson: null,
  exam: { best: 0, passed: false, total: 25, date: null },
  cert: { name: '' },
  settings: { theme: 'dark' },
  badges: [],
};

function cloneDefault() {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw);
    return {
      ...cloneDefault(),
      ...parsed,
      streak: { ...DEFAULT_STATE.streak, ...(parsed.streak || {}) },
      exam: { ...DEFAULT_STATE.exam, ...(parsed.exam || {}) },
      cert: { ...DEFAULT_STATE.cert, ...(parsed.cert || {}) },
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
      lessons: parsed.lessons || {},
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    };
  } catch {
    return cloneDefault();
  }
}

let state = read();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Depolama dolu veya devre dışı; uygulama çalışmaya devam eder.
  }
}

export function getState() {
  return state;
}

export function save() {
  persist();
}

export function reload() {
  state = read();
  return state;
}

function touchStreak() {
  const today = todayKey();
  if (state.streak.last === today) return;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  state.streak.days = state.streak.last === todayKey(yesterday) ? state.streak.days + 1 : 1;
  state.streak.last = today;
}

function ensureLesson(id) {
  if (!state.lessons[id]) {
    state.lessons[id] = {
      taskDone: false,
      quizScore: 0,
      quizTotal: 0,
      complete: false,
      taskXp: false,
      quizXp: 0,
      completeXp: false,
      updatedAt: null,
    };
  }
  return state.lessons[id];
}

export function getLessonProgress(id) {
  return ensureLesson(id);
}

export function setLastLesson(id) {
  state.lastLesson = id;
  persist();
}

export function getLastLesson() {
  return state.lastLesson;
}

export function markTaskDone(id, passed) {
  const entry = ensureLesson(id);
  const first = !entry.taskDone && passed;
  entry.taskDone = entry.taskDone || Boolean(passed);
  entry.updatedAt = new Date().toISOString();
  if (first) {
    entry.taskXp = true;
    state.xp += 10;
    touchStreak();
    awardBadge('ilk-kod', 'İlk Kod');
  }
  persist();
  return first;
}

export function setQuizScore(id, score, total) {
  const entry = ensureLesson(id);
  entry.quizTotal = total;
  const previous = entry.quizScore || 0;
  if (score > previous) {
    entry.quizScore = score;
    if (score > 0) {
      const gain = (score - previous) * 5;
      entry.quizXp = (entry.quizXp || 0) + gain;
      state.xp += gain;
      touchStreak();
    }
  }
  entry.updatedAt = new Date().toISOString();
  persist();
  return entry.quizScore;
}

export function isLessonComplete(id) {
  const entry = state.lessons[id];
  if (!entry) return false;
  return Boolean(entry.taskDone && entry.quizScore >= 2);
}

export function completeLesson(id) {
  const entry = ensureLesson(id);
  if (isLessonComplete(id) && !entry.complete) {
    entry.complete = true;
    if (!entry.completeXp) {
      entry.completeXp = true;
      state.xp += 20;
      touchStreak();
    }
    entry.updatedAt = new Date().toISOString();
    persist();
    return true;
  }
  return false;
}

export function lessonStatus(id) {
  const entry = state.lessons[id] || {};
  return {
    taskDone: Boolean(entry.taskDone),
    quizScore: entry.quizScore || 0,
    complete: Boolean(entry.complete),
  };
}

export function awardBadge(id, label) {
  if (state.badges.some((badge) => badge.id === id)) return;
  state.badges.push({ id, label, at: new Date().toISOString() });
  persist();
}

export function getStats(totalLessons, totalModules) {
  const completed = Object.values(state.lessons).filter((entry) => entry.complete).length;
  const percent = totalLessons ? Math.round((completed / totalLessons) * 100) : 0;
  const tasks = Object.values(state.lessons).filter((entry) => entry.taskDone).length;
  return {
    completed,
    totalLessons,
    totalModules,
    percent,
    tasks,
    xp: state.xp,
    streak: state.streak.days || 0,
    level: Math.floor(state.xp / 100) + 1,
    levelXp: state.xp % 100,
  };
}

export function getExam() {
  return state.exam;
}

export function setExamResult(score, total) {
  const passed = score >= 70;
  const firstPass = passed && !state.exam.passed;
  if (score > (state.exam.best || 0)) state.exam.best = score;
  state.exam.passed = state.exam.passed || passed;
  state.exam.total = total;
  state.exam.date = new Date().toISOString();
  touchStreak();
  if (firstPass) {
    state.xp += 50;
    awardBadge('mezun', 'Python Mezunu');
  }
  persist();
  return { ...state.exam, lastScore: score, lastPassed: passed };
}

export function setCertificateName(name) {
  state.cert.name = String(name || '').trim();
  persist();
}

export function getCertificateName() {
  return state.cert.name || '';
}

export function setTheme(theme) {
  state.settings.theme = theme === 'light' ? 'light' : 'dark';
  persist();
  return state.settings.theme;
}

export function getTheme() {
  return state.settings.theme;
}

export function exportProgress() {
  return JSON.stringify(
    {
      app: 'python-akademi',
      exportedAt: new Date().toISOString(),
      state,
    },
    null,
    2,
  );
}

export function importProgress(raw) {
  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  const incoming = parsed?.state || parsed;
  if (!incoming || typeof incoming !== 'object' || !incoming.lessons) {
    throw new Error('Geçersiz yedek dosyası.');
  }
  state = {
    ...cloneDefault(),
    ...incoming,
    streak: { ...DEFAULT_STATE.streak, ...(incoming.streak || {}) },
    exam: { ...DEFAULT_STATE.exam, ...(incoming.exam || {}) },
    cert: { ...DEFAULT_STATE.cert, ...(incoming.cert || {}) },
    settings: { ...DEFAULT_STATE.settings, ...(incoming.settings || {}) },
    lessons: incoming.lessons || {},
    badges: Array.isArray(incoming.badges) ? incoming.badges : [],
  };
  persist();
  return state;
}

export function resetProgress() {
  state = cloneDefault();
  persist();
  return state;
}
