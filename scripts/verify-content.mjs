#!/usr/bin/env node
/**
 * Tüm ders içeriklerini doğrular:
 *  - şema / ID / quiz bütünlüğü
 *  - örnek kodların Python 3 ile çalışması
 *  - görev çözümlerinin testleri geçmesi ve beklenen çıktıyı üretmesi
 */
import { readdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'js', 'data');
const PYTHON = process.env.PYTHON || 'python3';

const only = process.argv.slice(2);
const files = readdirSync(DATA_DIR)
  .filter((file) => /^m\d{2}\.js$/.test(file))
  .filter((file) => (only.length ? only.some((x) => file.includes(x)) : true))
  .sort();

let failures = 0;
let checks = 0;
const tempRoot = mkdtempSync(join(tmpdir(), 'pyakademi-'));

function fail(context, message) {
  failures += 1;
  console.error(`\n✗ ${context}\n  ${message}`);
}

function normalize(text) {
  return String(text ?? '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/g, ''))
    .join('\n')
    .trim();
}

function runPython(code, { stdin = '', timeout = 6000, label = '' } = {}) {
  const dir = mkdtempSync(join(tempRoot, 'run-'));
  const file = join(dir, 'main.py');
  writeFileSync(file, code, 'utf8');
  const result = spawnSync(PYTHON, [file], {
    cwd: dir,
    input: stdin,
    encoding: 'utf8',
    timeout,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
  rmSync(dir, { recursive: true, force: true });
  if (result.error) {
    return { ok: false, stdout: result.stdout || '', stderr: String(result.error), label };
  }
  return {
    ok: result.status === 0,
    status: result.status,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    label,
  };
}

function validateLesson(module, lesson, index) {
  const context = `${module.id} / ${lesson.id || `ders ${index + 1}`}`;
  checks += 1;
  if (!lesson.id || !lesson.id.startsWith(`${module.id}-l`)) fail(context, 'Ders ID eksik veya yanlış.');
  if (!lesson.title) fail(context, 'Ders başlığı yok.');
  if (!lesson.goal) fail(context, 'Ders hedefi yok.');
  if (!Array.isArray(lesson.sections) || lesson.sections.length < 3) fail(context, 'En az 3 içerik bölümü olmalı.');
  if (!lesson.task) fail(context, 'Görev yok.');
  if (!Array.isArray(lesson.quiz) || lesson.quiz.length < 3) fail(context, 'En az 3 quiz sorusu olmalı.');
  for (const [qi, question] of (lesson.quiz || []).entries()) {
    if (!question.q || !Array.isArray(question.options) || question.options.length < 2) {
      fail(context, `Quiz ${qi + 1} eksik/geçersiz.`);
    }
    if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.options.length) {
      fail(context, `Quiz ${qi + 1} cevap indeksi geçersiz.`);
    }
    if (!question.why) fail(context, `Quiz ${qi + 1} açıklaması yok.`);
  }

  const task = lesson.task;
  if (!task || !task.starter || !task.solution) {
    fail(context, 'Görev starter/çözüm eksik.');
    return;
  }
  if (!Array.isArray(task.checks) || task.checks.length === 0) {
    if (!task.expected) fail(context, 'Görevde test veya beklenen çıktı yok.');
  }

  const codeToRun = `${task.solution}\n\n${(task.checks || []).map((c) => c.code).join('\n\n')}\n`;
  const result = runPython(codeToRun, { stdin: task.stdin || '', label: `${lesson.id} görev` });
  if (!result.ok) {
    fail(context, `Görev çözümü/testleri başarısız:\n${(result.stderr || result.stdout).slice(0, 1200)}`);
  }
  if (task.expected) {
    const actual = normalize(result.stdout);
    const expected = normalize(task.expected);
    if (actual !== expected) {
      fail(context, `Beklenen çıktı uyuşmuyor.\nBeklenen: ${JSON.stringify(expected)}\nGelen:    ${JSON.stringify(actual)}`);
    }
  }

  // Örnek kodlar (runnable olanlar) çalışmalı.
  for (const [si, section] of (lesson.sections || []).entries()) {
    if (section.type !== 'code' || section.runnable === false) continue;
    const example = runPython(section.code, {
      stdin: section.stdin || '',
      label: `${lesson.id} örnek ${si + 1}`,
    });
    if (!example.ok) {
      fail(context, `Örnek kod ${si + 1} hata verdi:\n${(example.stderr || example.stdout).slice(0, 1200)}`);
    }
  }
}

console.log(`Python Akademi içerik doğrulaması (${PYTHON})`);
console.log(`Modüller: ${files.join(', ') || 'yok'}`);

for (const file of files) {
  const module = (await import(pathToFileURL(join(DATA_DIR, file)).href)).default;
  const context = `${module.id} (${file})`;
  checks += 1;
  if (!module.id || !module.title || !module.level) fail(context, 'Modül meta alanları eksik.');
  if (!Array.isArray(module.lessons) || module.lessons.length === 0) {
    fail(context, 'Modülde ders yok.');
    continue;
  }
  const ids = new Set();
  for (const [index, lesson] of module.lessons.entries()) {
    if (ids.has(lesson.id)) fail(context, `Tekrarlanan ders ID: ${lesson.id}`);
    ids.add(lesson.id);
    validateLesson(module, lesson, index);
  }
}

rmSync(tempRoot, { recursive: true, force: true });

console.log(`\n${failures === 0 ? '✅' : '❌'} ${checks} kontrol, ${failures} hata.`);
if (failures > 0) process.exitCode = 1;
