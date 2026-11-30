// منطق البحث المشترك بين الـ stores: keyword + semantic ودمجهم.
export const SEMANTIC_THRESHOLD = 0.35; // أقل تشابه (cosine) مقبول للنتائج بالمعنى فقط

const FIELDS = ["title", "description", "category", "domainsText", "learned", "content", "url", "source", "language"];

export function haystack(it) {
  return [...FIELDS.map((f) => (f === "domainsText" ? (it.domains || []).join(" ") : it[f] || "")), ...(it.tags || [])].join(" \n ").toLowerCase();
}

export function keywordMatch(it, q) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return false;
  const h = haystack(it);
  return terms.every((t) => h.includes(t));
}

export function cosine(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]; // الـ vectors normalized
  return s;
}

// المجالات: العمود الجديد، ولو فاضي ناخد التصنيف القديم
export const domainsOf = (it) => (it.domains?.length ? it.domains : it.category ? [it.category] : []);

export function passesFilters(it, f = {}) {
  if (f.domains?.length && !domainsOf(it).some((d) => f.domains.includes(d))) return false;
  if (f.types?.length && !f.types.includes(it.type)) return false;
  if (f.statuses?.length && !f.statuses.includes(it.status)) return false;
  if (f.category && it.category !== f.category) return false;
  return true;
}

// sims: Map(id -> similarity). الترتيب: الاتنين مع بعض، بعدين الأعلى تشابه.
export function rank(items, q, sims, filters) {
  const out = [];
  for (const it of items) {
    if (!passesFilters(it, filters)) continue;
    const kw = keywordMatch(it, q);
    const sim = sims?.get(it.id) ?? null;
    const sem = sim !== null && sim >= SEMANTIC_THRESHOLD;
    if (!kw && !sem) continue;
    out.push({ it, kw, sem, sim: sim ?? 0 });
  }
  out.sort((a, b) => (b.kw && b.sem) - (a.kw && a.sem) || b.sim - a.sim || (b.kw - a.kw));
  return out.map((r) => ({ ...r.it, _sim: r.sim, _kw: r.kw }));
}
