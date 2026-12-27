// One disposable Pyodide interpreter per script. Only the private reply port is
// observed by the frame. Python's global postMessage cannot submit a result.
import type { WheelAsset } from './worker-protocol';

interface Python {
  loadPackage(name: string): Promise<void>;
  runPython(code: string): unknown;
  unpackArchive(bytes: ArrayBuffer, format: string, options: { extractDir: string }): void;
}

async function render(source: string, indexURL: string, font: WheelAsset): Promise<ArrayBuffer[]> {
  const { loadPyodide } = await import(/* @vite-ignore */ indexURL + 'pyodide.mjs');
  const py: Python = await loadPyodide({ indexURL });
  await py.loadPackage('matplotlib');
  if (/[^\x00-\x7f]|\\u[0-9a-f]{4}/i.test(source)) {
    const bytes = await (await fetch(font.url, { credentials: 'omit', redirect: 'error' })).arrayBuffer();
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    if (Array.from(hash, b => b.toString(16).padStart(2, '0')).join('') !== font.sha256) {
      throw new Error('Invalid CJK font archive');
    }
    py.unpackArchive(bytes, 'zip', { extractDir: '/fonts' });
  }
  const result = py.runPython(`
import io, glob, os, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
for filename in glob.glob('/fonts/manimgx_fonts_cjk/*.ttc'):
    font_manager.fontManager.addfont(filename)
    plt.rcParams['font.family'] = [font_manager.FontProperties(fname=filename).get_name(), 'DejaVu Sans']
os.makedirs('/plots', exist_ok=True)
os.chdir('/plots')
plt.show = lambda *args, **kwargs: None
exec(compile(${JSON.stringify(source)}, 'plot.py', 'exec'), {'__name__': '__main__', '__file__': 'plot.py', 'plt': plt})
figures = plt.get_fignums()
files = [] if figures else sorted(glob.glob('/plots/*.png'))
if not 1 <= len(figures) + len(files) <= 24:
    raise ValueError('Produce between 1 and 24 figures or PNG files')
if sum(os.path.getsize(f) for f in files) > 7000000:
    raise ValueError('Plot output exceeds 7 MB')
images = [open(f, 'rb').read() for f in files]
for number in figures:
    figure = plt.figure(number)
    if figure.bbox.width * figure.bbox.height > 16777216:
        raise ValueError('Plot exceeds the pixel limit')
    buf = io.BytesIO()
    figure.savefig(buf, format='png', dpi='figure')
    images.append(buf.getvalue())
    if sum(map(len, images)) > 7000000:
        raise ValueError('Plot output exceeds 7 MB')
images
`) as { toJs(): Uint8Array[]; destroy(): void };
  try { return result.toJs().map(bytes => new Uint8Array(bytes).buffer); }
  finally { result.destroy(); }
}

globalThis.addEventListener('message', (event: MessageEvent) => {
  const { source, indexURL, font } = event.data;
  const port = event.ports[0]!;
  const reply = port.postMessage.bind(port);
  render(source, indexURL, font).then(
    images => reply({ images }, images),
    error => reply({ error: String(error).slice(-2000) }),
  );
}, { once: true });
