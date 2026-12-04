// تخزين محلي (localStorage) + بيانات تجريبية للـ demo.
import { rank, cosine } from "./search-util.js";

const now = (d = 0) => new Date(Date.now() - d * 864e5).toISOString();
const uid = () => crypto.randomUUID();
const blank = () => ({ description: "", category: "", domains: [], tags: [], status: "todo", learned: "", url: "", platform: "",
  content: "", language: "", source: "", image_path: "", embedding: null });

function samples() {
  const mk = (d, o) => ({ ...blank(), id: uid(), created_at: now(d), updated_at: now(d), ...o });
  return [
    mk(0.1, { type: "link", title: "شرح Data Modeling: Star Schema vs Snowflake", url: "https://www.youtube.com/watch?v=abc123", platform: "youtube",
      description: "فيديو بيشرح الفرق بين نموذج النجمة والندفة ومتى تستخدم كل واحد في الـ data warehouse.", category: "داتا", tags: ["modeling", "dwh"] }),
    mk(0.5, { type: "link", title: "Reel: 3 SQL tricks for faster queries", url: "https://www.instagram.com/reel/xyz/", platform: "instagram",
      description: "Short reel about indexing and avoiding SELECT * in production.", category: "داتا", tags: ["sql", "performance"], status: "favorite",
      learned: "الـ covering index بيوفّر قراءة الجدول كله" }),
    mk(1, { type: "link", title: "How to build a daily routine that sticks", url: "https://www.linkedin.com/pulse/daily-routine", platform: "linkedin",
      description: "مقال عن بناء عادات صغيرة والالتزام بيها.", category: "تطوير ذاتي", tags: ["habits"], status: "done", learned: "ابدأ بدقيقتين بس كل يوم" }),
    mk(2, { type: "prompt", title: "ملخّص مقال بنقاط", content: "Summarize the following article in 5 bullet points, then list 3 questions the author did not answer:\n\n{article}",
      category: "ذكاء اصطناعي", tags: ["summary", "chatgpt"], description: "برومبت بلخّص بيه أي مقال طويل." }),
    mk(3, { type: "prompt", title: "مراجعة كود SQL", content: "أنت مهندس بيانات خبير. راجع الـ query التالية من ناحية الأداء والقراءة واقترح نسخة أحسن مع الشرح:\n\n{query}",
      category: "داتا", tags: ["sql", "review"], status: "favorite" }),
    mk(4, { type: "snippet", title: "Running total with window function", language: "sql", category: "داتا", tags: ["sql", "window"],
      content: "SELECT order_date,\n       amount,\n       SUM(amount) OVER (ORDER BY order_date\n           ROWS UNBOUNDED PRECEDING) AS running_total\nFROM sales;",
      description: "Cumulative sum by date." }),
    mk(5, { type: "snippet", title: "قراءة CSV بـ pandas وتنضيف الأعمدة", language: "python", category: "داتا", tags: ["python", "pandas"], status: "done",
      content: "import pandas as pd\ndf = pd.read_csv('data.csv')\ndf.columns = df.columns.str.strip().str.lower().str.replace(' ', '_')\nprint(df.head())" }),
    mk(6, { type: "tool", title: "Excalidraw", url: "https://excalidraw.com", platform: "web", category: "تصميم", tags: ["diagram", "whiteboard"],
      description: "سبورة بيضاء لرسم الدياجرامز بشكل يدوي بسرعة." }),
    mk(7, { type: "tool", title: "DB Fiddle", url: "https://www.db-fiddle.com", platform: "web", category: "داتا", tags: ["sql", "playground"],
      description: "Online playground to test SQL queries without installing anything." }),
    mk(8, { type: "idea", title: "قاعدة الخمس دقايق", content: "لو المهمة هتاخد أقل من خمس دقايق اعملها دلوقتي بدل ما تسجّلها.", source: "كتاب Getting Things Done",
      category: "تطوير ذاتي", tags: ["productivity"], status: "favorite" }),
    mk(9, { type: "idea", title: "Idea: personal knowledge base", content: "Build a searchable library of everything I learn, so I stop re-googling the same things.",
      category: "أفكار", tags: ["project"] }),
  ];
}

export function createLocalStore({ demo = false } = {}) {
  const KEY = demo ? "library.demo.v1" : "library.items.v1";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  const write = (arr) => localStorage.setItem(KEY, JSON.stringify(arr));
  if (demo && !read()) write(samples());
  const all = () => read() || [];

  return {
    mode: demo ? "demo" : "local",
    async membership() { return { status: "approved", is_admin: false }; },
    async getDomains() { try { return JSON.parse(localStorage.getItem(KEY + ".domains")); } catch { return null; } },
    async setDomains(list) { localStorage.setItem(KEY + ".domains", JSON.stringify(list)); },
    async list() { return all().sort((x, y) => y.created_at.localeCompare(x.created_at)); },
    async add(item) {
      const it = { ...blank(), ...item, id: uid(), created_at: now(), updated_at: now() };
      write([it, ...all()]); return it;
    },
    async update(id, patch) {
      const arr = all(); const i = arr.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("not found");
      arr[i] = { ...arr[i], ...patch, updated_at: now() }; write(arr); return arr[i];
    },
    async remove(id) { write(all().filter((x) => x.id !== id)); },
    // الصور محليًا: الصورة نفسها (data URL) بتتحفظ مكان المسار
    async uploadImage(blob) {
      return new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = bad; r.readAsDataURL(blob); });
    },
    async imageUrls(paths) { return Object.fromEntries(paths.map((p) => [p, p])); },
    async removeImage() {},
    async needsIndex() { return all().filter((x) => !x.embedding); },
    async search(q, queryEmbedding, filters) {
      const arr = all(); const sims = new Map();
      if (queryEmbedding) for (const it of arr) if (it.embedding) sims.set(it.id, cosine(queryEmbedding, it.embedding));
      return rank(arr, q, sims, filters);
    },
    async replaceAll(items) { // استيراد: بيضيف الجديد بس
      const have = new Set(all().map((x) => x.id));
      write([...items.filter((x) => !have.has(x.id)).map((x) => ({ ...blank(), ...x })), ...all()]);
    },
  };
}
