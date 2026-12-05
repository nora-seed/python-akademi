/* Pyodide worker yaşam döngüsü ve istek yönetimi. */

const INIT_TIMEOUT = 90000;
const DEFAULT_TIMEOUT = 12000;

function splitStdin(text) {
  const value = String(text ?? '').replace(/\r\n/g, '\n');
  if (value.trim() === '') return [];
  return value.split('\n');
}

export class PythonRunner {
  constructor() {
    this.worker = null;
    this.sequence = 0;
    this.pending = new Map();
    this.readyPromise = null;
    this.readyResolve = null;
    this.readyReject = null;
    this.readyTimer = null;
    this.status = 'idle';
    this.version = null;
    this.onStatus = null;
  }

  setStatus(status, detail = '') {
    this.status = status;
    if (typeof this.onStatus === 'function') this.onStatus(status, detail);
  }

  createWorker() {
    // Sürüm sorgusu, eski service worker önbelleğindeki worker dosyasının
    // kullanılmasını engeller; güncelleme anında yeni worker indirilir.
    const workerUrl = new URL('./pyodide-worker.js?v=1.0.2', import.meta.url);
    const worker = new Worker(workerUrl);
    worker.onmessage = (event) => this.handleMessage(event.data);
    worker.onerror = (event) => {
      this.failAll(new Error(event.message || 'Python worker hatası.'));
      this.reset();
    };
    return worker;
  }

  ensureReady() {
    if (this.readyPromise) return this.readyPromise;
    if (!this.worker) this.worker = this.createWorker();
    this.setStatus('loading');

    this.readyPromise = new Promise((resolve, reject) => {
      this.readyResolve = resolve;
      this.readyReject = reject;
      this.readyTimer = setTimeout(() => {
        this.failAll(new Error('Python motoru zamanında yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.'));
        this.reset();
      }, INIT_TIMEOUT);
      this.worker.postMessage({ type: 'init', id: 0 });
    });

    return this.readyPromise;
  }

  handleMessage(data) {
    if (!data || typeof data !== 'object') return;

    if (data.type === 'ready') {
      clearTimeout(this.readyTimer);
      this.version = data.version || null;
      this.setStatus('ready', this.version);
      if (this.readyResolve) this.readyResolve(data.version);
      this.readyResolve = null;
      this.readyReject = null;
      return;
    }

    if (data.type === 'init-error') {
      clearTimeout(this.readyTimer);
      const error = new Error(
        'Python (Pyodide) yüklenemedi. İlk kullanımda internet bağlantısı gerekir; bağlantı varsa sayfayı yenile.',
      );
      this.setStatus('error');
      if (this.readyReject) this.readyReject(error);
      this.readyResolve = null;
      this.readyReject = null;
      this.reset();
      return;
    }

    let entry = this.pending.get(data.id);
    if (!entry && data.type === 'stream' && this.pending.size === 1) {
      // Eski worker sürümleri akış parçalarına id eklemiyordu. Tek bekleyen
      // istek varsa parçayı ona yönlendirerek çıktının kaybolmasını önle.
      entry = this.pending.values().next().value;
    }
    if (!entry) return;

    if (data.type === 'stream') {
      const text = data.text || '';
      if (data.stream === 'stderr') entry.stderr += text;
      else entry.stdout += text;
      if (entry.onStream) {
        try {
          entry.onStream(data.stream, text);
        } catch {
          // yoksay
        }
      }
      return;
    }

    if (data.type === 'result') {
      clearTimeout(entry.timer);
      this.pending.delete(data.id);
      entry.resolve({
        stdout: entry.stdout,
        stderr: entry.stderr,
        result: data.result || '',
        error: data.error || '',
        tests: data.tests || [],
      });
    }
  }

  failAll(error) {
    for (const [id, entry] of this.pending) {
      clearTimeout(entry.timer);
      entry.reject(error);
      this.pending.delete(id);
    }
  }

  reset() {
    if (this.worker) {
      try {
        this.worker.terminate();
      } catch {
        // yoksay
      }
    }
    this.worker = null;
    this.readyPromise = null;
    this.readyResolve = null;
    this.readyReject = null;
    clearTimeout(this.readyTimer);
    this.setStatus('idle');
  }

  async run(code, options = {}) {
    const { stdin = '', tests = [], timeout = DEFAULT_TIMEOUT, onStream = null } = options;
    await this.ensureReady();

    const id = ++this.sequence;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.failAll(
          new Error(
            `Kod ${Math.round(timeout / 1000)} saniyede bitmedi. Sonsuz döngü olabilir; Python yeniden başlatıldı.`,
          ),
        );
        this.reset();
      }, timeout);

      this.pending.set(id, {
        resolve,
        reject,
        timer,
        onStream,
        stdout: '',
        stderr: '',
      });

      this.worker.postMessage({
        type: 'run',
        id,
        code: String(code || ''),
        stdin: splitStdin(stdin),
        tests,
      });
    });
  }

  async warmup() {
    try {
      await this.ensureReady();
      return true;
    } catch {
      return false;
    }
  }

  terminate() {
    this.failAll(new Error('Python durduruldu.'));
    this.reset();
  }
}

export const runner = new PythonRunner();
