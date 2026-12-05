/* Python Akademi — Pyodide Web Worker
   CPython'u ana iş parçacığını kilitlemeden çalıştırır. */

const VERSIONS = ['314.0.8', '0.29.5'];
let pyodide = null;
let initPromise = null;

// Pyodide 314.x'te `batched` satır sonlarını yutuyor ve yarım satırları
// çalıştırmalar arasında taşıyor. Bu yüzden ham bayt akışını kendimiz
// UTF-8 olarak çözüp satır sonlarında iletiyoruz.
let streamDecoders = null;
let streamBuffers = null;

// Aynı anda tek çalıştırma olduğu için (runQueue) aktif isteğin kimliğini
// tutmak yeterli. Akış parçaları bu kimlikle gönderilmezse ana iş parçacığı
// onları eşleştiremez ve tüm çıktı sessizce kaybolur.
let currentRunId = null;

function post(message) {
  self.postMessage(message);
}

function resetStreams() {
  streamDecoders = {
    stdout: new TextDecoder('utf-8'),
    stderr: new TextDecoder('utf-8'),
  };
  streamBuffers = { stdout: [], stderr: [] };
}

function flushStream(stream, final = false) {
  if (!streamDecoders || !streamBuffers) return;
  const chunks = streamBuffers[stream];
  if (!chunks.length && !final) return;
  const bytes = new Uint8Array(chunks);
  const text = streamDecoders[stream].decode(bytes, { stream: !final });
  streamBuffers[stream] = [];
  if (text) post({ type: 'stream', id: currentRunId, stream, text });
}

function handleByte(stream, byte) {
  if (!streamBuffers) return;
  const buffer = streamBuffers[stream];
  buffer.push(byte);
  if (byte === 10 || buffer.length >= 8192) flushStream(stream, false);
}

function setStreams(instance) {
  instance.setStdout({ raw: (byte) => handleByte('stdout', byte) });
  instance.setStderr({ raw: (byte) => handleByte('stderr', byte) });
}

async function flushPythonStreams() {
  // Python tarafındaki tamponu boşalt; `end=""` ile yazılan yarım
  // satırlar ancak bu çağrıdan sonra ham akışa düşer.
  try {
    await pyodide.runPythonAsync('import sys\nsys.stdout.flush()\nsys.stderr.flush()');
  } catch {
    // yoksay
  }
  flushStream('stdout', true);
  flushStream('stderr', true);
}

async function init() {
  if (pyodide) return pyodide;
  if (initPromise) return initPromise;
  initPromise = (async () => {
    let lastError = null;
    for (const version of VERSIONS) {
      try {
        const indexURL = `https://cdn.jsdelivr.net/pyodide/v${version}/full/`;
        importScripts(`${indexURL}pyodide.js`);
        const instance = await loadPyodide({ indexURL });
        resetStreams();
        setStreams(instance);
        pyodide = instance;
        post({ type: 'ready', version });
        return pyodide;
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError || new Error('Pyodide yüklenemedi.');
  })();
  try {
    return await initPromise;
  } catch (error) {
    initPromise = null;
    throw error;
  }
}

function buildPrelude(stdinLines) {
  const lines = JSON.stringify(Array.isArray(stdinLines) ? stdinLines : []);
  return `
import builtins as _pa_builtins

__name__ = "__main__"
_pa_stdin_lines = ${lines}

def _pa_input(prompt=""):
    if prompt:
        print(prompt, end="")
    if _pa_stdin_lines:
        return _pa_stdin_lines.pop(0)
    raise EOFError("Girdi bitti. 'Girdiler' kutusuna yeterli satır ekleyin.")

_pa_builtins.input = _pa_input
`;
}

function formatError(error) {
  const type = error?.type ? `${error.type}: ` : '';
  const message = error?.message || String(error);
  return `${type}${message}`.trim();
}

async function runCode(payload) {
  const { id, code, stdin, tests } = payload;
  await init();

  currentRunId = id;
  resetStreams();
  const globals = pyodide.toPy({});
  const testResults = [];
  try {
    await pyodide.runPythonAsync(buildPrelude(stdin), { globals });
    let value;
    try {
      value = await pyodide.runPythonAsync(String(code || ''), { globals });
    } catch (error) {
      await flushPythonStreams();
      post({ type: 'result', id, error: formatError(error), tests: [] });
      return;
    }

    // Kullanıcı kodunun çıktısını testlerden önce gönder.
    await flushPythonStreams();

    let resultText = '';
    if (value !== undefined && value !== null) {
      try {
        resultText = String(value);
      } catch {
        resultText = '';
      }
      if (typeof value?.destroy === 'function') {
        try {
          value.destroy();
        } catch {
          // yoksay
        }
      }
    }

    for (const test of tests || []) {
      try {
        await pyodide.runPythonAsync(test.code, { globals });
        testResults.push({ name: test.name, pass: true, error: '' });
      } catch (error) {
        testResults.push({
          name: test.name,
          pass: false,
          error: formatError(error),
        });
      }
    }

    await flushPythonStreams();

    post({ type: 'result', id, result: resultText, tests: testResults, error: '' });
  } finally {
    try {
      globals.destroy();
    } catch {
      // yoksay
    }
  }
}

// Aynı anda gelen çalıştırma isteklerini sıraya al; aksi halde iki kod
// parçası aynı stdout tamponunu paylaşır.
let runQueue = Promise.resolve();

self.onmessage = async (event) => {
  const data = event.data || {};
  if (data.type === 'init') {
    try {
      await init();
    } catch (error) {
      post({ type: 'init-error', id: data.id, error: formatError(error) });
    }
    return;
  }
  if (data.type === 'run') {
    runQueue = runQueue
      .then(() => runCode(data))
      .catch((error) => {
        post({ type: 'result', id: data.id, error: formatError(error), tests: [] });
      });
  }
};
