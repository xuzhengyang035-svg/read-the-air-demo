// The extension's real local emotion model, running in the demo page.
// What you type in the demo chat box is read by the same model and rules as the extension
// (multilingual-e5-small + nearest labelled examples). The model (~130 MB) is downloaded
// once from Hugging Face and then cached by the browser; until it is ready, the demo
// falls back to a simple keyword check.
import { pipeline, env } from '../extension/vendor/transformers.js';
import { loadRefs, rank } from '../extension/lib/knn.js';
import { toTone } from '../extension/lib/reading.js';

const base = new URL('../extension/', import.meta.url).href;
env.allowLocalModels = false;
env.allowRemoteModels = true;
env.backends.onnx.wasm.wasmPaths = base + 'vendor/ort/';
env.backends.onnx.wasm.numThreads = 1;

const M = window.LocalModel = { ready: false, loading: null, cache: new Map() };
M.load = () => M.loading ||= (async () => {
  await loadRefs(base + 'models/');
  const fe = await pipeline('feature-extraction', 'Xenova/multilingual-e5-small', { dtype: 'q8', device: 'wasm' });
  M.embed = async (t) => (await fe(['query: ' + t.slice(0, 400)], { pooling: 'mean', normalize: true })).data;
  M.ready = true;
  window.dispatchEvent(new Event('localmodelready'));
})().catch((e) => { console.warn('[local model]', e); M.loading = null; });
M.tone = async (text) => {
  if (M.cache.has(text)) return M.cache.get(text);
  const q = await M.embed(text);
  const r = toTone(text, rank(q, 'emotion', text), rank(q, 'attitude', text));
  M.cache.set(text, r);
  return r;
};
// start downloading shortly after the page opens, so it's ready by the time you type
setTimeout(M.load, 1500);
