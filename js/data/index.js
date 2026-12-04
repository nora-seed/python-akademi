import m01 from './m01.js';
import m02 from './m02.js';
import m03 from './m03.js';
import m04 from './m04.js';
import m05 from './m05.js';
import m06 from './m06.js';
import m07 from './m07.js';
import m08 from './m08.js';
import m09 from './m09.js';
import m10 from './m10.js';
import m11 from './m11.js';
import m12 from './m12.js';

export const MODULES = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12];

export const LEVELS = [
  { id: 'baslangic', label: 'Başlangıç', range: 'M1–M4', color: 'success' },
  { id: 'orta', label: 'Orta', range: 'M5–M8', color: 'primary' },
  { id: 'ileri', label: 'İleri', range: 'M9–M12', color: 'accent' },
];

export const ALL_LESSONS = MODULES.flatMap((module) =>
  module.lessons.map((lesson, index) => ({
    ...lesson,
    moduleId: module.id,
    moduleTitle: module.title,
    moduleIcon: module.icon,
    level: module.level,
    moduleIndex: MODULES.indexOf(module),
    lessonIndex: index,
  })),
);

export const TOTAL_LESSONS = ALL_LESSONS.length;
export const TOTAL_MODULES = MODULES.length;

const lessonMap = new Map(ALL_LESSONS.map((lesson) => [lesson.id, lesson]));

export function getLesson(id) {
  return lessonMap.get(id) || null;
}

export function getModule(id) {
  return MODULES.find((module) => module.id === id) || null;
}

export function getModuleLessons(moduleId) {
  return ALL_LESSONS.filter((lesson) => lesson.moduleId === moduleId);
}

export function getNextLesson(id) {
  const index = ALL_LESSONS.findIndex((lesson) => lesson.id === id);
  if (index === -1 || index === ALL_LESSONS.length - 1) return null;
  return ALL_LESSONS[index + 1];
}

export function getPrevLesson(id) {
  const index = ALL_LESSONS.findIndex((lesson) => lesson.id === id);
  if (index <= 0) return null;
  return ALL_LESSONS[index - 1];
}

export function getFirstLesson() {
  return ALL_LESSONS[0];
}

export function buildExamQuestionPool() {
  return ALL_LESSONS.flatMap((lesson) =>
    lesson.quiz.map((question, index) => ({
      ...question,
      id: `${lesson.id}-q${index + 1}`,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      moduleId: lesson.moduleId,
      moduleTitle: lesson.moduleTitle,
      moduleIcon: lesson.moduleIcon,
    })),
  );
}

/**
 * 12 modülün her birinden en az bir soru olacak şekilde 25 soru seçer.
 */
export function buildExam(count = 25) {
  const pool = buildExamQuestionPool();
  const selected = [];
  const used = new Set();

  for (const module of MODULES) {
    const candidates = pool.filter((question) => question.moduleId === module.id);
    if (!candidates.length) continue;
    const question = candidates[Math.floor(Math.random() * candidates.length)];
    selected.push(question);
    used.add(question.id);
  }

  const remaining = pool.filter((question) => !used.has(question.id));
  for (let i = remaining.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
  }

  for (const question of remaining) {
    if (selected.length >= count) break;
    selected.push(question);
    used.add(question.id);
  }

  for (let i = selected.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [selected[i], selected[j]] = [selected[j], selected[i]];
  }

  return selected.slice(0, count);
}
