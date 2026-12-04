// خزنة: الواجهة + ربط الـ store والبحث.
import { createLocalStore } from "./store-local.js";
import * as embed from "./embed.js";
import { itemText } from "./embed.js";
import { passesFilters, domainsOf } from "./search-util.js";

const $ = (s, r = document) => r.querySelector(s);
const params = new URLSearchParams(location.search);

// ---------- icons (SVG ثابتة، lucide-style) ----------
const ICONS = {
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  prompt: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
  snippet: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  idea: '<path d="M9 18h6M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r=".5"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  sort: '<path d="M3 6h13M3 12h9M3 18h5M18 9V20M15 17l3 3 3-3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8h10M7 12h10M7 16h6"/>',
  library: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M9 7h7M9 11h5"/>',
};
function icon(name, cls = "") {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", ("i " + cls).trim()); s.setAttribute("aria-hidden", "true");
  s.innerHTML = ICONS[name] || ""; return s;
}

const TYPES = { link: "لينك", idea: "فكرة", prompt: "برومبت", tool: "أداة", snippet: "كود" };
const CONTENT_LABEL = { prompt: "نص البرومبت", snippet: "الكود", idea: "الفكرة أو الاقتباس" };
const STATUS = { todo: "لسه", done: "خلصته", favorite: "مفضّل" };
const NEXT = { todo: "done", done: "favorite", favorite: "todo" };
const PLATFORMS = [["youtube", /(youtube\.com|youtu\.be)/], ["instagram", /instagram\.com/], ["tiktok", /tiktok\.com/],
  ["facebook", /(facebook\.com|fb\.watch|fb\.com)/], ["x", /(^|\.)(x\.com|twitter\.com)/], ["linkedin", /linkedin\.com/]];
const PLAT_NAME = { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", x: "X", linkedin: "LinkedIn", web: "موقع" };

let store, items = [], editingId = null, formType = "link", formStatus = "todo", searchSeq = 0;
const filters = { types: [], statuses: [], domains: [] };
// المجالات: قايمة المستخدم (من حسابه) + أي مجال مستخدم في عنصر
const DEFAULT_DOMAINS = ["Data Engineering", "Data Analysis", "Power BI", "Data Architecture", "AI", "Azure"];
let domainList = [], formDomains = [];
const uniq = (a) => [...new Set(a.filter(Boolean))];
const allDomains = () => uniq([...domainList, ...items.flatMap(domainsOf)]);
async function loadDomains() { try { domainList = (await store.getDomains()) ?? DEFAULT_DOMAINS; } catch { domainList = DEFAULT_DOMAINS; } }
async function saveDomains(list) {
  domainList = uniq(list);
  try { await store.setDomains(domainList); } catch (ex) { toast("ماقدرتش أحفظ المجالات: " + (ex.message || ex)); }
}
function addDomainPrompt(after) {
  const n = (prompt("اسم المجال الجديد:") || "").trim(); if (!n) return;
  saveDomains([...domainList, n]).then(() => after?.(n));
}
let sortBy = localStorage.getItem("sort") || "new";
const SORTS = { new: "الأحدث", old: "الأقدم", fav: "المفضّل", todo: "اللي لسه", az: "أبجدي" };
// قايمة ترتيب صغيرة جنب البحث بدل الـ select (عشان تبقى عربي من اليمين على الموبايل)
// القايمة فيها الترتيب، وعلى الموبايل كمان الحالة (على اللاب الحالة chips جنب البحث)
function closeSort() { $("#sortMenu").hidden = true; $("#sortBtn").setAttribute("aria-expanded", "false"); }
function drawSort() {
  $("#sortLabel").textContent = SORTS[sortBy];
  $("#sortBtn").classList.toggle("has-filter", filters.statuses.length > 0);
  const opt = (role, on, label, click, style) => el("button", { type: "button", role, "aria-checked": String(on), class: "sort-opt", style, onclick: click },
    el("span", {}, label), on ? icon("check") : null);
  $("#sortMenu").replaceChildren(
    el("div", { class: "menu-h" }, "الترتيب"),
    ...Object.entries(SORTS).map(([k, t]) => opt("menuitemradio", k === sortBy, t,
      () => { sortBy = k; localStorage.setItem("sort", k); closeSort(); refresh(); })),
    el("div", { class: "menu-h st-sec" }, "الحالة"),
    ...Object.entries(STATUS).map(([k, t]) => {
      const b = opt("menuitemcheckbox", filters.statuses.includes(k), t, () => { toggle(filters.statuses, k); refresh(); });
      b.classList.add("st-sec"); b.querySelector("span").prepend(el("i", { class: "dot", style: `--sc: var(--s-${k})` })); return b;
    }));
}
function wireSort() {
  const btn = $("#sortBtn"), menu = $("#sortMenu");
  menu.onclick = (e) => e.stopPropagation(); // القايمة بتترسم من جديد، فالضغطة جوّاها ماتقفلهاش
  btn.onclick = (e) => { e.stopPropagation(); const open = menu.hidden; menu.hidden = !open; btn.setAttribute("aria-expanded", String(open)); };
  document.addEventListener("click", () => { if (!menu.hidden) closeSort(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSort(); });
  drawSort();
}
const STATUS_RANK = { fav: { favorite: 0, todo: 1, done: 2 }, todo: { todo: 0, favorite: 1, done: 2 } };
function sortItems(list) {
  const byDate = (a, b) => (b.created_at || "").localeCompare(a.created_at || "");
  const r = STATUS_RANK[sortBy];
  const cmp = sortBy === "old" ? (a, b) => -byDate(a, b)
    : sortBy === "az" ? (a, b) => a.title.localeCompare(b.title, "ar")
    : r ? (a, b) => r[a.status] - r[b.status] || byDate(a, b)
    : byDate;
  return [...list].sort(cmp);
}

// مقارنة اللينكات: من غير www والـ / الأخيرة وبارامترات التتبّع، وyoutu.be وshorts زي watch?v=
function normUrl(u) {
  try {
    const x = new URL(u.trim()); let h = x.hostname.replace(/^(www|m)\./, ""), p = x.pathname.replace(/\/+$/, "");
    let id = h === "youtu.be" ? p.slice(1) : h === "youtube.com" ? (x.searchParams.get("v") || p.match(/^\/(shorts|live)\/([^/]+)/)?.[2]) : null;
    if (id) return "yt:" + id;
    [...x.searchParams.keys()].forEach((k) => { if (/^(utm_|fbclid|igsh|si$|feature$|ref$)/.test(k)) x.searchParams.delete(k); });
    const qs = x.searchParams.toString();
    return h + p + (qs ? "?" + qs : "");
  } catch { return (u || "").trim(); }
}
const findDup = (u) => { const n = u && normUrl(u); return n ? items.find((i) => i.url && i.id !== editingId && normUrl(i.url) === n) : null; };

// ---------- helpers ----------
export function detectPlatform(url) {
  try { const h = new URL(url).hostname; return (PLATFORMS.find(([, re]) => re.test(h)) || ["web"])[0]; } catch { return "web"; }
}
const extractUrl = (s) => (s || "").match(/https?:\/\/[^\s]+/)?.[0] || "";
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 1800);
}
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") e.className = v; else if (k === "style") e.style.cssText = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k);
  return e;
}
const needsUrl = (t) => t === "link" || t === "tool";
const typeIc = (t) => el("span", { class: "type-ic", style: `--tc: var(--c-${t})` }, icon(t));
const shortUrl = (u) => { try { const x = new URL(u); return x.hostname.replace(/^www\./, "") + (x.pathname.length > 1 ? x.pathname : ""); } catch { return u; } };

// ---------- theme ----------
function setTheme(t) {
  document.documentElement.dataset.theme = t; localStorage.setItem("theme", t);
  document.querySelector('meta[name="theme-color"]').content = t === "dark" ? "#121015" : "#F3F6FA";
}
function wireTheme() {
  document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
    b.replaceChildren(icon("moon", "moon"), icon("sun", "sun"));
    b.onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
  setTheme(document.documentElement.dataset.theme);
  if (params.get("theme")) setTheme(params.get("theme")); // للمراجعة
}

// ---------- semantic status ----------
function setNote(msg) { const n = $("#note"); n.textContent = msg || ""; n.hidden = !msg; }
function onModelStatus(s) {
  if (s.status === "loading") setNote("بيحمّل البحث بالمعنى... (أول مرة بس، ممكن ياخد دقيقة)");
  else if (s.status === "failed") setNote("البحث بالمعنى مش شغّال دلوقتي (" + (s.error || "").slice(0, 80) + ") — البحث بالكلمات شغّال عادي.");
  else setNote("");
}
async function ensureModel() {
  try { await embed.loadModel(onModelStatus); return true; } catch { return false; }
}
async function embedItem(it) {
  try { return await store.update(it.id, { embedding: await embed.embedText(itemText(it)) }); } catch { return null; }
}
async function indexMissing(onProgress) {
  if (!(await ensureModel())) return 0;
  const missing = await store.needsIndex(); let n = 0;
  for (const it of missing) { if (await embedItem(it)) n++; onProgress?.(n, missing.length); }
  return n;
}

// ---------- rendering ----------
function chip(kids, pressed, on, style) {
  return el("button", { class: "chip", type: "button", "aria-pressed": String(pressed), onclick: on, style }, kids);
}
function renderFilters() {
  $("#typeChips").replaceChildren(...Object.entries(TYPES).map(([k, lb]) =>
    chip([icon(k), lb], filters.types.includes(k), () => { toggle(filters.types, k); refresh(); }, `--tc: var(--c-${k})`)));
  $("#statusChips").replaceChildren(...Object.entries(STATUS).map(([k, lb]) =>
    chip([el("span", { class: "dot" }), lb], filters.statuses.includes(k), () => { toggle(filters.statuses, k); refresh(); }, `--sc: var(--s-${k})`)));
  drawSort();
  const doms = allDomains();
  filters.domains = filters.domains.filter((d) => doms.includes(d));
  $("#domChips").replaceChildren(...doms.map((d) =>
    el("button", { class: "chip dom", type: "button", dir: "auto", "aria-pressed": String(filters.domains.includes(d)),
      onclick: () => { toggle(filters.domains, d); refresh(); } }, d)));
}
const toggle = (arr, v) => { const i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1); };

async function copy(text) {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = el("textarea"); t.value = text; document.body.append(t); t.select(); document.execCommand("copy"); t.remove();
  }
  toast("اتنسخ ✓");
}

function card(it, searching) {
  const head = el("div", { class: "card-head" },
    typeIc(it.type), el("span", { class: "type-name" }, TYPES[it.type]),
    it.type === "link" && it.platform ? el("span", { class: "badge" }, PLAT_NAME[it.platform] || it.platform) : null,
    it.type === "snippet" && it.language ? el("span", { class: "badge", dir: "ltr" }, it.language) : null,
    el("button", { class: "status", type: "button", style: `--sc: var(--s-${it.status})`, title: "دوس لتغيير الحالة", onclick: () => cycleStatus(it) }, STATUS[it.status]));
  const body = [head, el("h3", { dir: "auto" }, it.title)];
  const img = it.image_path && imgUrls[it.image_path];
  if (img) body.push(el("button", { class: "thumb", type: "button", title: "دوس للتكبير", onclick: () => viewImage(img) }, el("img", { src: img, alt: "", loading: "lazy" })));
  if (it.description) body.push(el("p", { class: "desc", dir: "auto", title: "دوس للتوسيع", onclick: (e) => e.currentTarget.classList.toggle("open") }, it.description));
  if (it.content) {
    const mono = it.type === "snippet";
    body.push(el("pre", { class: "code" + (mono ? " mono" : ""), dir: mono ? "ltr" : "auto", title: "دوس للتوسيع", onclick: (e) => e.currentTarget.classList.toggle("open") }, it.content));
  }
  if (it.type === "idea" && it.source) body.push(el("div", { class: "meta", dir: "auto" }, "المصدر: " + it.source));
  if (it.url) body.push(el("a", { class: "link-row", href: it.url, target: "_blank", rel: "noopener noreferrer" }, icon("external"), el("span", {}, shortUrl(it.url))));
  if (it.learned) body.push(el("div", { class: "learned", dir: "auto" }, it.learned));
  const tags = (it.tags || []).map((t) => el("span", { class: "tag", dir: "auto" }, "#" + t));
  const sim = searching && it._sim ? el("span", { class: "sim" }, `${it._kw ? "كلمة + " : ""}معنى ${Math.round(it._sim * 100)}%`) : null;
  const doms = domainsOf(it).map((d) => el("span", { class: "cat", dir: "auto" }, d));
  if (doms.length || tags.length || sim) body.push(el("div", { class: "meta" }, ...doms, ...tags, sim));

  const acts = [];
  if (it.url) acts.push(el("a", { class: "act primary", href: it.url, target: "_blank", rel: "noopener noreferrer" }, icon("external"), "فتح"));
  if (it.content && it.type !== "idea") acts.push(el("button", { class: "act primary", type: "button", onclick: () => copy(it.content) }, icon("copy"), "نسخ"));
  acts.push(el("button", { class: "act", type: "button", onclick: () => openForm(it) }, icon("edit"), "تعديل"));
  acts.push(el("button", { class: "act del", type: "button", "aria-label": "حذف", title: "حذف", onclick: () => removeItem(it) }, icon("trash")));
  body.push(el("div", { class: "card-actions" }, acts));
  return el("article", { class: "card", "data-id": it.id }, body);
}

function render(list, searching) {
  $("#grid").replaceChildren(...list.map((it) => card(it, searching)));
  $("#empty").hidden = list.length > 0 || searching || items.length > 0;
  $("#count").textContent = searching ? `${list.length} نتيجة` : items.length ? `${list.length} عنصر` : "";
  if (searching && !list.length) $("#count").textContent = "مفيش نتايج. جرّب كلمات تانية.";
}

// ---------- data flow ----------
async function reload() { items = await store.list(); await loadImgUrls(); renderFilters(); await refresh(); }

async function refresh() {
  renderFilters();
  const q = $("#q").value.trim(); const seq = ++searchSeq;
  if (!q) { render(sortItems(items.filter((i) => passesFilters(i, filters))), false); return; }
  render(await store.search(q, null, filters), true); // الكلمات الأول بسرعة
  if (q.length < 2) return;
  if (!(await ensureModel()) || seq !== searchSeq) return;
  try {
    await indexMissing();
    const qe = await embed.embedText(q);
    if (seq !== searchSeq) return;
    render(await store.search(q, qe, filters), true);
  } catch (e) { setNote("البحث بالمعنى فشل: " + String(e.message || e).slice(0, 80)); }
}

async function cycleStatus(it) {
  const u = await store.update(it.id, { status: NEXT[it.status] });
  Object.assign(it, u); await refresh();
}
async function removeItem(it) {
  if (!confirm(`تحذف «${it.title}»؟`)) return;
  await store.remove(it.id); store.removeImage(it.image_path); toast("اتحذف"); await reload();
}

// ---------- form ----------
function setFormType(t) {
  formType = t;
  $("#typePick").replaceChildren(...Object.entries(TYPES).map(([k, lb]) =>
    el("button", { class: "type-tile", type: "button", style: `--tc: var(--c-${k})`, "aria-pressed": String(k === t), onclick: () => setFormType(k) }, typeIc(k), lb)));
  document.querySelectorAll("#itemForm [data-for]").forEach((l) => (l.hidden = !l.dataset.for.split(" ").includes(t)));
  if (CONTENT_LABEL[t]) $("#contentLabel").textContent = CONTENT_LABEL[t];
  const c = $("#itemForm").elements.content;
  c.dir = t === "snippet" ? "ltr" : "auto"; c.style.fontFamily = t === "snippet" ? "ui-monospace, Consolas, monospace" : "";
  updatePlatHint();
}
function setFormDomains(list) {
  formDomains = uniq(list);
  $("#domPick").replaceChildren(...uniq([...allDomains(), ...formDomains]).map((d) =>
    el("button", { class: "chip", type: "button", dir: "auto", "aria-pressed": String(formDomains.includes(d)),
      onclick: () => { toggle(formDomains, d); domTouched = true; markAutoDomains(false); setFormDomains(formDomains); suggest(); } }, d)),
    el("button", { class: "chip add-dom", type: "button", onclick: () => addDomainPrompt((n) => setFormDomains([...formDomains, n])) }, icon("plus"), "مجال جديد"));
}
function setFormStatus(s) {
  formStatus = s;
  $("#statusPick").replaceChildren(...Object.entries(STATUS).map(([k, lb]) =>
    chip([el("span", { class: "dot" }), lb], k === s, () => setFormStatus(k), `--sc: var(--s-${k})`)));
}
function updatePlatHint() {
  const u = $("#itemForm").elements.url.value.trim(), h = $("#platHint");
  const p = formType === "link" && /^https?:\/\//.test(u) ? detectPlatform(u) : "";
  h.hidden = !p; h.textContent = p ? "المصدر: " + PLAT_NAME[p] : "";
  const d = needsUrl(formType) ? findDup(u) : null, dh = $("#dupHint");
  dh.hidden = !d; dh.textContent = d ? `اللينك ده محفوظ قبل كده: «${d.title}»` : "";
}

// عنوان تلقائي: YouTube وTikTok بيدّوا oEmbed من المتصفح مباشرة (من غير وسيط)
const OEMBED = { youtube: (u) => `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(u)}`,
  tiktok: (u) => `https://www.tiktok.com/oembed?url=${encodeURIComponent(u)}` };
let metaSeq = 0, titleTouched = false, metaPending = null;
function fetchMeta() { return (metaPending = doFetchMeta()); }
async function doFetchMeta() {
  const f = $("#itemForm").elements, u = f.url.value.trim(), seq = ++metaSeq;
  const p = formType === "link" && /^https?:\/\//.test(u) ? detectPlatform(u) : "";
  if (!OEMBED[p] || titleTouched || editingId) return;
  const h = $("#platHint"); h.textContent = "المصدر: " + PLAT_NAME[p] + " · بيجيب العنوان...";
  try {
    const r = await fetch(OEMBED[p](u)); if (!r.ok) throw 0;
    const m = await r.json(); if (seq !== metaSeq || titleTouched) return;
    if (m.title) autoFill("title", m.title.slice(0, 200));
    if (m.author_name) autoFill("description", (p === "youtube" ? "قناة: " : "من: ") + m.author_name);
    h.textContent = "المصدر: " + PLAT_NAME[p] + " · العنوان اتجاب ✓";
    suggest();
  } catch { if (seq === metaSeq) h.textContent = "المصدر: " + PLAT_NAME[p]; }
}
function focusFirst() {
  const f = $("#itemForm").elements;
  (needsUrl(formType) ? (f.url.value ? f.title : f.url) : (f.content.value ? f.title : f.content)).focus();
}
function openForm(it = null, prefill = {}) {
  editingId = it?.id || null; titleTouched = false; metaSeq++;
  const f = $("#itemForm"); f.reset(); $("#formErr").hidden = true; resetFormImg(it);
  $("#formTitle").textContent = it ? "تعديل" : "إضافة جديدة";
  const d = it || prefill;
  // الإضافة الجديدة تاخد النوع المختار في الفلتر فوق (لو نوع واحد)
  const type = d.type || (filters.types.length === 1 ? filters.types[0] : "link");
  for (const k of ["title", "url", "content", "language", "source", "description", "learned"]) if (d[k]) f.elements[k].value = d[k];
  f.elements.tags.value = (d.tags || []).join(", ");
  // آخر مجالات اتحفظت لنفس النوع بس (البرومبت ميورّثش مجال الاقتباس)
  let last = []; try { const l = JSON.parse(localStorage.getItem("lastDomains")); if (l?.type === type) last = l.domains || []; } catch { /* فاضي */ }
  resetAuto();
  setFormDomains(it ? domainsOf(it) : d.domains || last);
  if (!it && !d.domains && last.length) markAutoDomains(true);
  $("#suggest").hidden = true; sugSeq++;
  $("#quickBtn").hidden = !!it;
  setFormType(type);
  setFormStatus(d.status || "todo");
  $("#moreBox").open = !!(it && ((it.tags || []).length || it.learned || it.status !== "todo"));
  if (!$("#formDlg").open) $("#formDlg").showModal();
  focusFirst();
  if (!it && d.url && !d.title) fetchMeta();
  if (!it && d.content) { guessFromContent(); suggest(); }
}
async function pasteUrl() {
  try {
    const txt = await navigator.clipboard.readText();
    if (allUrls(txt).length > 1 && !editingId) return bulkAdd(allUrls(txt));
    const u = extractUrl(txt) || txt.trim();
    const f = $("#itemForm").elements; f.url.value = u; updatePlatHint();
    if (!f.title.value) { const rest = txt.replace(u, "").trim(); if (rest) f.title.value = rest.slice(0, 120); }
    f.title.focus(); fetchMeta();
  } catch { toast("المتصفح مارضيش يقرا الحافظة، الصق بـ Ctrl+V"); $("#itemForm").elements.url.focus(); }
}
// ---------- الصورة: تصغير قبل الرفع، معاينة، عرض كبير، OCR ----------
const imgUrls = {}; // path -> رابط العرض
let formImg = { blob: null, path: "", removed: false };
async function shrinkImage(file, max = 1280) { // بتصغّر الصورة على الجهاز قبل الرفع
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = el("canvas", { width: Math.round(bmp.width * s), height: Math.round(bmp.height * s) });
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const webp = await new Promise((ok) => c.toBlob(ok, "image/webp", 0.82));
  return webp?.type === "image/webp" ? webp : new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.85));
}
function showImgPrev(url) {
  $("#imgPrev").hidden = !url; if (url) $("#imgPrev img").src = url;
  $("#ocrBtn").hidden = !url; $("#ocrMsg").hidden = true;
}
function resetFormImg(it) {
  formImg = { blob: null, path: it?.image_path || "", removed: false };
  $("#imgInput").value = ""; showImgPrev(formImg.path ? imgUrls[formImg.path] : "");
}
async function loadImgUrls() {
  const need = [...new Set(items.map((i) => i.image_path).filter((p) => p && !imgUrls[p]))];
  if (need.length) try { Object.assign(imgUrls, await store.imageUrls(need)); } catch { /* الصور بس مش هتظهر */ }
}
function viewImage(url) { $("#imgDlg img").src = url; $("#imgDlg").showModal(); }
function wireImage() {
  $("#imgInput").onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try { formImg.blob = await shrinkImage(file); formImg.removed = false; showImgPrev(URL.createObjectURL(formImg.blob)); }
    catch { toast("مقدرتش أفتح الصورة دي"); }
  };
  $("#imgDel").onclick = () => { formImg.blob = null; formImg.removed = true; $("#imgInput").value = ""; showImgPrev(""); };
  $("#ocrBtn").onclick = runOcr;
  $("#closeImg").onclick = () => $("#imgDlg").close();
  $("#imgDlg").onclick = (e) => { if (e.target.id === "imgDlg") $("#imgDlg").close(); };
}
// OCR جوّه المتصفح (tesseract.js): بيتحمّل أول ما تحتاجه بس، والصورة مش بتتبعت لأي حد
let tessP = null;
const loadTess = () => (tessP ||= new Promise((ok, bad) => {
  const s = el("script", { src: "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js" });
  s.onload = () => ok(window.Tesseract); s.onerror = () => { tessP = null; bad(new Error("load")); };
  document.head.append(s);
}));
async function runOcr() {
  const msg = $("#ocrMsg"), btn = $("#ocrBtn"), src = formImg.blob || $("#imgPrev img").src;
  msg.hidden = false; msg.textContent = "بقرا الكلام... أول مرة بتاخد وقت عشان بيحمّل ملفات اللغة"; btn.disabled = true;
  try {
    const { data } = await (await loadTess()).recognize(src, "ara+eng");
    const text = data.text.replace(/\n{3,}/g, "\n\n").trim();
    if (!text) { msg.textContent = "مالقيتش كلام واضح في الصورة"; return; }
    const c = $("#itemForm").elements.content;
    if (c.value.trim() && !confirm("خانة الاقتباس فيها كلام. أستبدله باللي اتقرا من الصورة؟")) { msg.textContent = "سبت الكلام زي ما هو"; return; }
    c.value = text; c.dispatchEvent(new Event("input", { bubbles: true }));
    msg.textContent = "اتقرا ✓ راجعه وصلّح أي غلطة";
  } catch { msg.textContent = "القراءة فشلت. اتأكد من النت وجرّب تاني"; }
  finally { btn.disabled = false; }
}

async function saveForm(e) {
  e.preventDefault();
  const f = $("#itemForm").elements, v = (k) => f[k].value.trim();
  const t = formType, err = $("#formErr");
  const item = { type: t, title: v("title"), description: v("description"), domains: [...formDomains], category: formDomains[0] || "",
    tags: v("tags").split(/[,،]/).map((s) => s.trim()).filter(Boolean), status: formStatus, learned: v("learned"),
    url: "", platform: "", content: "", language: "", source: "" };
  if (needsUrl(t)) { item.url = v("url"); if (t === "link") item.platform = detectPlatform(item.url); }
  else item.content = v("content");
  if (t === "snippet") item.language = v("language");
  if (t === "idea") item.source = v("source");
  if (quick && !item.title) {
    if (metaPending) { $("#saveBtn").disabled = true; await metaPending; $("#saveBtn").disabled = false; item.title = v("title"); item.description ||= v("description"); }
    if (!item.title) item.title = item.url ? shortUrl(item.url).slice(0, 120) : item.content.split("\n")[0].slice(0, 80);
  }
  quick = false;
  const missing = needsUrl(t) && !item.url ? ["الرابط", f.url] : !needsUrl(t) && !item.content ? ["المحتوى", f.content] : !item.title ? ["العنوان", f.title] : null;
  if (missing) { err.textContent = `${missing[0]} مطلوب`; err.hidden = false; missing[1].focus(); return; }
  const dup = item.url && findDup(item.url);
  if (dup && !confirm(`اللينك ده محفوظ قبل كده باسم «${dup.title}». تحفظه تاني برضه؟`)) return;
  $("#saveBtn").disabled = true;
  try {
    let saved;
    if (formImg.blob) { item.image_path = await store.uploadImage(formImg.blob); if (formImg.path) store.removeImage(formImg.path); }
    else if (formImg.removed) { item.image_path = ""; if (formImg.path) store.removeImage(formImg.path); }
    if (editingId) { item.embedding = null; saved = await store.update(editingId, item); } else saved = await store.add(item);
    if (!editingId) localStorage.setItem("lastDomains", JSON.stringify({ type: item.type, domains: item.domains }));
    $("#formDlg").close(); toast("اتحفظ ✓"); await reload();
    embedItem(saved); // الفهرسة في الخلفية
  } catch (ex) { err.textContent = "فشل الحفظ: " + (ex.message || ex); err.hidden = false; }
  finally { $("#saveBtn").disabled = false; }
}

// ---------- توفير وقت: حفظ سريع، لزق في أي حتة، اقتراحات، كذا لينك مرة واحدة ----------
let quick = false;
const allUrls = (s) => [...new Set((s || "").match(/https?:\/\/[^\s"'<>]+/g) || [])];
const NOFILTER = { types: [], statuses: [], domains: [] };

async function bulkAdd(urls) {
  editingId = null;
  const seen = new Set(), fresh = urls.filter((u) => { const n = normUrl(u); if (seen.has(n) || findDup(u)) return false; seen.add(n); return true; });
  const skipped = urls.length - fresh.length;
  if (!fresh.length) { toast("كل اللينكات دي محفوظة قبل كده"); return; }
  if (!confirm(`لقيت ${urls.length} لينك${skipped ? ` (${skipped} محفوظ قبل كده أو مكرر، هتخطاه)` : ""}.\nأحفظ ${fresh.length} في المكتبة على إنهم «لسه»؟`)) return;
  if ($("#formDlg").open) $("#formDlg").close();
  let n = 0;
  for (const u of fresh) {
    toast(`بيحفظ ${n + 1} من ${fresh.length}...`);
    const p = detectPlatform(u); let m = null;
    if (OEMBED[p]) try { const r = await fetch(OEMBED[p](u)); if (r.ok) m = await r.json(); } catch { /* من غير عنوان */ }
    try {
      const saved = await store.add({ type: "link", url: u, platform: p, title: (m?.title || shortUrl(u)).slice(0, 200),
        description: m?.author_name ? (p === "youtube" ? "قناة: " : "من: ") + m.author_name : "",
        category: "", domains: [], tags: [], status: "todo", learned: "", content: "", language: "", source: "" });
      n++; embedItem(saved);
    } catch (ex) { toast("فشل حفظ لينك: " + (ex.message || ex)); }
  }
  await reload(); toast(`اتحفظ ${n} لينك ✓`);
}

function onPagePaste(e) {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.querySelector("dialog[open]") || $("#app").hidden) return;
  const txt = (e.clipboardData?.getData("text") || "").trim(); if (!txt) return;
  e.preventDefault();
  const urls = allUrls(txt);
  if (urls.length > 1) return bulkAdd(urls);
  if (urls.length === 1) return openForm(null, { type: "link", url: urls[0], title: txt.replace(urls[0], "").trim().slice(0, 120) });
  openForm(null, { type: "prompt", content: txt });
}

// اقتراح التصنيف والتاجات من أقرب حاجات محفوظة في المعنى
let sugSeq = 0;
async function suggest() {
  const f = $("#itemForm").elements, seq = ++sugSeq, box = $("#suggest");
  const text = [f.title.value, f.description.value, needsUrl(formType) ? "" : f.content.value].join(" ").trim();
  if (text.length < 4 || !items.length) { box.hidden = true; return; }
  if (!(await ensureModel()) || seq !== sugSeq) return;
  let res;
  try { await indexMissing(); const qe = await embed.embedText(text); if (seq !== sugSeq) return; res = await store.search(text, qe, NOFILTER); }
  catch { return; }
  const near = res.filter((i) => i.id !== editingId && i._sim >= 0.4).slice(0, 6);
  const curTags = f.tags.value.split(/[,،]/).map((x) => x.trim().toLowerCase());
  const score = (map, k, w) => k && map.set(k, (map.get(k) || 0) + w);
  const cats = new Map(), tags = new Map();
  near.forEach((i) => { domainsOf(i).forEach((d) => score(cats, d, i._sim)); (i.tags || []).forEach((t) => score(tags, t, i._sim)); });
  const top = (m, skip) => [...m].filter(([k]) => !skip(k)).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const cs = top(cats, (k) => formDomains.includes(k)).slice(0, 3), ts = top(tags, (k) => curTags.includes(k.toLowerCase())).slice(0, 5);
  if ((!formDomains.length || autoDoms) && !domTouched && cs.length) { setFormDomains([cs.shift()]); markAutoDomains(true); }
  if (!cs.length && !ts.length) { box.hidden = true; return; }
  box.replaceChildren(el("span", {}, "مقترح:"),
    ...cs.map((c) => el("button", { class: "chip sug", type: "button", dir: "auto", onclick: () => { setFormDomains([...formDomains, c]); suggest(); } }, c)),
    ...ts.map((t) => el("button", { class: "chip sug tagc", type: "button", dir: "auto", onclick: () => {
      f.tags.value = [...f.tags.value.split(/[,،]/).map((x) => x.trim()).filter(Boolean), t].join(", "); $("#moreBox").open = true; suggest(); } }, "#" + t)));
  box.hidden = false;
}

// ---------- ملء تلقائي من غير AI: كل حاجة اتملت لوحدها عليها «تلقائي ✕» تمسحها ----------
const autoSet = new Set(); let autoDoms = false, domTouched = false;
const fieldOf = (name) => $("#itemForm").elements[name].closest(".field");
function setMarker(box, on, onClear) {
  box.classList.toggle("is-auto", on);
  let b = box.querySelector(":scope > .auto-x");
  if (on && !b) box.append(el("button", { class: "auto-x", type: "button", title: "امسح اللي اتملى تلقائي", onclick: (e) => { e.preventDefault(); onClear(); } }, "تلقائي ✕"));
  else if (!on && b) b.remove();
  $("#clearAuto").hidden = !autoSet.size && !autoDoms;
}
function markAuto(name, on) {
  on ? autoSet.add(name) : autoSet.delete(name);
  setMarker(fieldOf(name), on, () => { $("#itemForm").elements[name].value = ""; if (name === "title") titleTouched = true; markAuto(name, false); });
}
function markAutoDomains(on) {
  autoDoms = on; setMarker($("#domPick").closest(".field"), on, () => { domTouched = true; markAutoDomains(false); setFormDomains([]); });
}
function autoFill(name, val) { // بيملا لو الخانة فاضية أو لسه تلقائية، ومش بيلمس اللي انت كتبته
  const inp = $("#itemForm").elements[name];
  if (!val || (inp.value.trim() && !autoSet.has(name))) return;
  inp.value = val; markAuto(name, true);
}
function resetAuto() { [...autoSet].forEach((n) => markAuto(n, false)); markAutoDomains(false); domTouched = false; }
function clearAllAuto() {
  [...autoSet].forEach((n) => { $("#itemForm").elements[n].value = ""; markAuto(n, false); });
  if (autoDoms) { setFormDomains([]); markAutoDomains(false); domTouched = true; }
  titleTouched = true;
}

const LANGS = [["dax", /\b(CALCULATE|SUMX|FILTER\s*\(|VAR\s+\w+\s*=|RETURN\b|DIVIDE\s*\()|:=/],
  ["sql", /\b(select\s[\s\S]*\sfrom|insert\s+into|create\s+table|update\s+\w+\s+set|join\s+\w+\s+on)\b/i],
  ["python", /^\s*(def |import |from \w+ import|print\(|class \w+:)/m], ["powershell", /\$\w+\s*=|\b(Get|Set|New)-[A-Z]\w+/],
  ["javascript", /\b(const|let)\s+\w+\s*=|=>|console\.log|function\s*\w*\(/], ["bash", /^\s*(sudo |apt |echo |cd |ls |grep )/m]];
const detectLang = (t) => (LANGS.find(([, re]) => re.test(t)) || [""])[0];
function shortTitle(t) {
  t = t.replace(/^[\s«»"“”'\-–—•*#>]+|[\s«»"“”']+$/g, "").split(/\n/)[0];
  t = (t.match(/^[\s\S]*?[.!?؟](?=\s|$)/)?.[0] || t).replace(/[.!؟?]+$/, "").trim();
  const w = t.split(/\s+/); return w.length > 9 ? w.slice(0, 8).join(" ") + "…" : t;
}
function guessFromContent() {
  if (needsUrl(formType) || editingId) return;
  const txt = $("#itemForm").elements.content.value.trim(); if (txt.length < 3) return;
  let body = txt, src = "";
  if (formType === "idea") { // «...» — فلان  /  قال فلان: ...
    const end = txt.match(/(?:^|\s)[—–~-]{1,2}\s*([^\n—–~]{2,60})\s*$/), start = txt.match(/^(?:قال|يقول|says)\s+([^:،,\n]{2,40})\s*[:،,]/);
    if (end) { src = end[1].trim(); body = txt.slice(0, end.index).trim(); } else if (start) { src = start[1].trim(); body = txt.slice(start[0].length).trim(); }
    autoFill("source", src);
  }
  if (formType === "snippet") {
    autoFill("language", detectLang(txt));
    const cm = txt.match(/^\s*(?:--|#|\/\/)\s*(.{3,80})$/m); body = cm ? cm[1] : txt;
  }
  if (!titleTouched) autoFill("title", shortTitle(body));
}

// ---------- إدارة المجالات ----------
function renderDomManager() {
  const doms = allDomains();
  $("#domList").replaceChildren(...doms.map((d) => {
    const n = items.filter((i) => domainsOf(i).includes(d)).length;
    return el("div", { class: "dom-item" }, el("span", { class: "name", dir: "auto" }, d), el("span", { class: "count" }, `${n} عنصر`),
      el("button", { class: "icon-btn", type: "button", title: "تغيير الاسم", "aria-label": "تغيير الاسم", onclick: () => renameDomain(d) }, icon("edit")),
      el("button", { class: "icon-btn", type: "button", title: "مسح", "aria-label": "مسح", onclick: () => deleteDomain(d, n) }, icon("trash")));
  }));
  if (!doms.length) $("#domList").replaceChildren(el("p", { class: "note" }, "مفيش مجالات لسه."));
}
async function patchDomain(from, to) { // to = null يعني امسح
  for (const it of items.filter((i) => domainsOf(i).includes(from))) {
    const ds = uniq(domainsOf(it).map((d) => (d === from ? to : d)));
    await store.update(it.id, { domains: ds, category: ds[0] || "" });
  }
}
async function renameDomain(d) {
  const n = (prompt(`الاسم الجديد لـ «${d}»:`, d) || "").trim(); if (!n || n === d) return;
  await saveDomains(domainList.includes(d) ? domainList.map((x) => (x === d ? n : x)) : [...domainList, n]);
  await patchDomain(d, n); await reload(); renderDomManager(); toast("اتغيّر ✓");
}
async function deleteDomain(d, count) {
  if (!confirm(count ? `تمسح مجال «${d}»؟ هيتشال من ${count} عنصر، والعناصر نفسها هتفضل.` : `تمسح مجال «${d}»؟`)) return;
  await saveDomains(domainList.filter((x) => x !== d));
  await patchDomain(d, null); await reload(); renderDomManager(); toast("اتمسح");
}
function wireDomains() {
  $("#domainsBtn").onclick = () => { $("#setDlg").close(); renderDomManager(); $("#domDlg").showModal(); };
  $("#closeDom").onclick = () => $("#domDlg").close();
  $("#domAdd").onsubmit = async (e) => {
    e.preventDefault(); const n = e.target.elements.name.value.trim(); if (!n) return;
    await saveDomains([...domainList, n]); e.target.reset(); renderFilters(); renderDomManager();
  };
}

// ---------- settings ----------
function download(name, text) {
  const a = el("a", { href: URL.createObjectURL(new Blob([text], { type: "application/json" })), download: name });
  document.body.append(a); a.click(); a.remove();
}
function wireSettings() {
  const msg = (m) => ($("#setMsg").textContent = m);
  $("#settingsBtn").onclick = () => { msg(""); $("#setDlg").showModal(); };
  $("#closeSet").onclick = () => $("#setDlg").close();
  $("#membersBtn").onclick = () => { $("#setDlg").close(); loadMembers(); $("#memDlg").showModal(); };
  $("#closeMem").onclick = () => $("#memDlg").close();
  $("#exportBtn").onclick = async () => { download(`library-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(await store.list(), null, 2)); msg("اتصدّر ✓"); };
  $("#importBtn").onclick = () => $("#importFile").click();
  $("#importFile").onchange = async (e) => {
    try {
      const arr = JSON.parse(await e.target.files[0].text());
      if (!Array.isArray(arr)) throw new Error("الملف مش قايمة عناصر");
      await store.replaceAll(arr.filter((x) => x && x.id && x.type && x.title)); await reload(); msg("اتستورد ✓");
    } catch (ex) { msg("فشل الاستيراد: " + ex.message); }
    e.target.value = "";
  };
  $("#reindexBtn").onclick = async () => {
    msg("بيحمّل الموديل...");
    if (!(await ensureModel())) { msg("البحث بالمعنى مش متاح دلوقتي."); return; }
    const n = await indexMissing((a, b) => msg(`بيفهرس ${a}/${b}...`)); msg(`خلص: ${n} عنصر اتفهرس ✓`);
  };
  $("#signoutBtn").onclick = async () => { await store.auth.signOut(); location.reload(); };
}

function wireKeys() {
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.querySelector("dialog[open]");
    if ($("#formDlg").open && e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $("#itemForm").requestSubmit(); return; }
    if (typing || $("#app").hidden) return;
    if (e.key === "/") { e.preventDefault(); $("#q").focus(); }
    else if (e.key === "n" || e.key === "N" || e.key === "ى") { e.preventDefault(); openForm(); }
  });
}

// ---------- boot ----------
async function pickStore() {
  if (params.get("demo") === "1") return createLocalStore({ demo: true });
  try {
    const cfg = await import("./config.js");
    if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
      const { createSupabaseStore } = await import("./store-supabase.js");
      return createSupabaseStore(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    }
  } catch { /* config.js مش موجود: وضع محلي */ }
  return createLocalStore();
}

async function startApp() {
  $("#login").hidden = true; $("#app").hidden = false;
  if (store.mode !== "supabase") { const b = $("#modeBadge"); b.hidden = false; b.textContent = store.mode === "demo" ? "تجريبي" : "محلي"; }
  $("#signoutBtn").hidden = store.mode !== "supabase";
  await loadDomains();
  await reload();
  const sh = { title: params.get("title") || "", text: params.get("text") || "", url: params.get("url") || "" };
  if (params.get("view") === "add") openForm(null, { type: params.get("type") || "link" });
  else if (sh.url || sh.text || sh.title) {
    const url = extractUrl(sh.url) || extractUrl(sh.text);
    openForm(null, { type: "link", url, title: sh.title || (sh.text.replace(url, "").trim().slice(0, 120)) });
    history.replaceState(null, "", location.pathname);
  }
  if (params.get("view") === "settings") $("#setDlg").showModal();
  if (params.get("view") === "edit" && items[0]) openForm(items[0]);
  if (params.get("selftest")) (await import("./selftest.js")).run({ store, embed, reload, refresh });
}

async function main() {
  document.querySelectorAll("[data-icon]").forEach((n) => n.prepend(icon(n.dataset.icon)));
  wireTheme();
  store = await pickStore();
  $("#fab").onclick = () => openForm();
  $("#emptyAdd").onclick = () => openForm();
  $("#cancelBtn").onclick = () => $("#formDlg").close();
  $("#closeForm").onclick = () => $("#formDlg").close();
  $("#pasteBtn").onclick = pasteUrl;
  const uf = $("#itemForm").elements.url; let metaT;
  uf.addEventListener("input", () => {
    const us = allUrls(uf.value); if (us.length > 1 && !editingId) { uf.value = ""; updatePlatHint(); return bulkAdd(us); }
    updatePlatHint(); clearTimeout(metaT); metaT = setTimeout(fetchMeta, 500); });
  $("#itemForm").elements.title.addEventListener("input", () => { titleTouched = true; markAuto("title", false); });
  for (const k of ["description", "source", "language"]) $("#itemForm").elements[k].addEventListener("input", () => markAuto(k, false));
  let gT; $("#itemForm").elements.content.addEventListener("input", () => { clearTimeout(gT); gT = setTimeout(guessFromContent, 500); });
  $("#clearAuto").onclick = clearAllAuto;
  let sugT; for (const k of ["title", "description", "content"])
    $("#itemForm").elements[k].addEventListener("input", () => { clearTimeout(sugT); sugT = setTimeout(suggest, 700); });
  $("#quickBtn").onclick = () => { quick = true; $("#itemForm").requestSubmit(); };
  document.addEventListener("paste", onPagePaste);
  wireSort(); wireImage();
  $("#itemForm").addEventListener("submit", saveForm);
  let timer; $("#q").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(refresh, 300); });
  wireDomains();
  wireSettings(); wireKeys();
  if (params.get("q")) $("#q").value = params.get("q");

  if (store.mode === "supabase" && !(await store.auth.session())) { showLogin(); return; }
  await gate();
}

// ---------- الدخول، التسجيل، والموافقة ----------
let signingUp = false;
function showLogin() {
  $("#login").hidden = false;
  const setMode = (up) => {
    signingUp = up;
    $("#loginSubmit").textContent = up ? "اعمل الحساب" : "دخول";
    $("#loginSwitch").textContent = up ? "عندك حساب؟ ادخل" : "معندكش حساب؟ اعمل حساب جديد";
    $("#loginForm").elements.password.autocomplete = up ? "new-password" : "current-password";
    $("#loginErr").hidden = true; $("#loginOk").hidden = true;
  };
  $("#loginSwitch").onclick = () => setMode(!signingUp);
  $("#loginForm").onsubmit = async (e) => {
    e.preventDefault(); const f = e.target.elements, err = $("#loginErr"), ok = $("#loginOk");
    err.hidden = true; ok.hidden = true;
    try {
      if (!signingUp) { await store.auth.signIn(f.email.value, f.password.value); return gate(); }
      if (f.password.value.length < 8) throw new Error("الباسورد لازم 8 حروف على الأقل");
      const inNow = await store.auth.signUp(f.email.value, f.password.value);
      if (inNow) return gate();
      ok.textContent = "اتعمل ✓ ابعتنالك إيميل تأكيد. افتحه ودوس على اللينك، وبعدين ارجع ادخل من هنا.";
      ok.hidden = false; setMode(false); ok.hidden = false;
    } catch (ex) { err.textContent = (signingUp ? "التسجيل فشل: " : "الدخول فشل: ") + ex.message; err.hidden = false; }
  };
}
// بعد الدخول: لو الحساب متوافق عليه يفتح خزنة، غير كده شاشة الانتظار
let me = { status: "approved", is_admin: false };
async function gate() {
  // لو الـ function مش موجودة (الداتابيز قبل 004) نفتح عادي، والحماية الحقيقية في الـ RLS
  try { me = await store.membership(); } catch { me = { status: "approved", is_admin: false }; }
  $("#login").hidden = true;
  if (me.status !== "approved") {
    $("#pending").hidden = false; $("#app").hidden = true;
    $("#pendingMsg").textContent = me.status === "rejected" ? "للأسف طلب الانضمام اترفض." : "طلبك وصل، ومستني موافقة صاحب خزنة. أول ما يوافق هتقدر تدخل وتبدأ.";
    $("#pendingRetry").onclick = () => gate();
    $("#pendingOut").onclick = async () => { await store.auth.signOut(); location.reload(); };
    return;
  }
  $("#pending").hidden = true;
  await startApp();
  if (me.is_admin) loadMembers();
}
async function loadMembers() {
  let list = []; try { list = await store.listMembers(); } catch { return; }
  const waiting = list.filter((m) => m.status === "pending").length;
  $("#membersBtn").hidden = false;
  $("#membersCount").hidden = !waiting; $("#membersCount").textContent = waiting;
  $("#settingsBtn").classList.toggle("has-filter", waiting > 0);
  const S = { pending: "مستني", approved: "متوافق عليه", rejected: "مرفوض" };
  $("#memList").replaceChildren(...(list.filter((m) => !m.is_admin).length ? list.filter((m) => !m.is_admin).map((m) =>
    el("div", { class: "dom-item mem-item" },
      el("span", { class: "mem-who" }, el("b", { dir: "ltr" }, m.email), el("small", {}, `${S[m.status]} · ${new Date(m.requested_at).toLocaleDateString("ar-EG")}`)),
      m.status !== "approved" ? el("button", { class: "mini-btn", type: "button", onclick: () => decide(m, "approved") }, "موافقة") : null,
      m.status !== "rejected" ? el("button", { class: "mini-btn danger", type: "button", onclick: () => decide(m, "rejected") }, m.status === "approved" ? "إيقاف" : "رفض") : null))
    : [el("p", { class: "note" }, "مفيش طلبات لسه.")]));
}
async function decide(m, status) {
  if (status === "rejected" && !confirm(`${m.status === "approved" ? "توقف" : "ترفض"} ${m.email}؟`)) return;
  try { await store.setMemberStatus(m.user_id, status); toast(status === "approved" ? "اتوافق عليه ✓" : "اتعمل ✓"); await loadMembers(); }
  catch (ex) { toast("فشل: " + (ex.message || ex)); }
}
main();

// الموبايل: الهيدر الثابت فيه الاسم والبحث بس، والفلاتر بتتنقل لأول الصفحة وتطلع مع الـ scroll
const phone = matchMedia("(max-width: 560px)");
function placeFilters() {
  const parts = [$(".filters"), $("#domChips")];
  if (phone.matches) $("main").prepend(...parts);
  else $(".search-row").after(...parts);
}
placeFilters();
phone.addEventListener("change", placeFilters);

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
