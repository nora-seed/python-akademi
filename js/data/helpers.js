// Ders içeriği yazmayı kısaltan küçük yardımcılar.

export const p = (html) => ({ type: 'p', html });
export const tip = (html) => ({ type: 'tip', html });
export const warn = (html) => ({ type: 'warn', html });
export const info = (html) => ({ type: 'info', html });
export const list = (items) => ({ type: 'list', items });
export const table = (head, rows) => ({ type: 'table', head, rows });

export const code = (source, opts = {}) => ({
  type: 'code',
  code: source,
  runnable: opts.runnable !== false,
  caption: opts.caption || '',
  stdin: opts.stdin || '',
});

export const q = (question, options, answer, why) => ({
  q: question,
  options,
  answer,
  why,
});

/**
 * Kod görevi üretir.
 * @param {string} prompt  Görev açıklaması (HTML olabilir)
 * @param {string} starter Başlangıç kodu
 * @param {string[]} checks Python assert blokları
 * @param {string} solution Örnek çözüm
 * @param {string} hint İpucu
 * @param {string|null} expected Beklenen çıktı (tam eşleşme)
 * @param {string} stdin input() için satırlar
 */
export function task(prompt, starter, checks, solution, hint = '', expected = null, stdin = '') {
  return {
    prompt,
    starter,
    solution,
    hint,
    expected,
    stdin,
    checks: (checks || []).map((source, i) => ({
      name: `Test ${i + 1}`,
      code: source,
    })),
  };
}
