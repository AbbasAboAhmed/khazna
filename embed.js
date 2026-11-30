// البحث بالمعنى: transformers.js في المتصفح. بيتحمّل عند أول استخدام ويتخزن في الـ cache.
const TF_URL = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2";
export const MODEL = "Xenova/paraphrase-multilingual-MiniLM-L12-v2";
export const DIMS = 384;

let extractor = null, loading = null;
export const state = { status: "idle", error: null }; // idle | loading | ready | failed

export function isReady() { return state.status === "ready"; }

export function loadModel(onStatus = () => {}) {
  if (extractor) return Promise.resolve(extractor);
  if (loading) return loading;
  state.status = "loading"; onStatus(state);
  loading = (async () => {
    try {
      const { pipeline, env } = await import(TF_URL);
      env.allowLocalModels = false;
      extractor = await pipeline("feature-extraction", MODEL);
      state.status = "ready";
      return extractor;
    } catch (e) {
      state.status = "failed"; state.error = String(e?.message || e);
      loading = null;
      throw e;
    } finally { onStatus(state); }
  })();
  return loading;
}

export async function embedText(text) {
  const ex = await loadModel();
  const out = await ex(text, { pooling: "mean", normalize: true });
  const v = Array.from(out.data);
  if (v.length !== DIMS) throw new Error(`embedding length ${v.length}, expected ${DIMS}`);
  return v;
}

export function itemText(it) {
  return [it.title, it.description, it.category, (it.domains || []).join(" "), (it.tags || []).join(" "), it.learned, (it.content || "").slice(0, 1000)]
    .filter(Boolean).join(". ");
}
