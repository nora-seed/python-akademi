import { CodeJar } from '../vendor/codejar.js';

/**
 * CodeJar + Prism tabanlı editör; yüklenemezse textarea'ya düşer.
 */
export function createEditor(element, initialCode = '', options = {}) {
  const { onChange = null, placeholder = '' } = options;
  element.setAttribute('data-placeholder', placeholder);

  try {
    const highlight = (editor) => {
      const code = editor.textContent || '';
      if (window.Prism?.languages?.python) {
        editor.innerHTML = window.Prism.highlight(code, window.Prism.languages.python, 'python');
      }
    };

    const jar = CodeJar(element, highlight, {
      tab: '    ',
      addClosing: true,
      preserveIdent: true,
      history: true,
    });
    jar.updateCode(initialCode);
    if (typeof onChange === 'function') jar.onUpdate(onChange);

    return {
      getCode: () => jar.toString(),
      setCode: (code) => jar.updateCode(String(code ?? '')),
      focus: () => element.focus(),
      destroy: () => jar.destroy(),
    };
  } catch {
    const textarea = document.createElement('textarea');
    textarea.className = 'editor';
    textarea.spellcheck = false;
    textarea.value = initialCode;
    textarea.setAttribute('aria-label', element.getAttribute('aria-label') || 'Python kodu');
    element.replaceWith(textarea);
    if (typeof onChange === 'function') {
      textarea.addEventListener('input', () => onChange(textarea.value));
    }
    return {
      getCode: () => textarea.value,
      setCode: (code) => {
        textarea.value = String(code ?? '');
      },
      focus: () => textarea.focus(),
      destroy: () => textarea.remove(),
    };
  }
}
