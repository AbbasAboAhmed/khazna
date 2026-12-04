// تخزين Supabase: جدول items + Auth بإيميل وباسورد + RPC match_items.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { rank } from "./search-util.js";

const COLS = "id,type,title,description,category,domains,tags,status,learned,url,platform,content,language,source,image_path,created_at,updated_at";

export function createSupabaseStore(url, key) {
  const sb = createClient(url, key);
  const must = ({ data, error }) => { if (error) throw error; return data; };
  const clean = (o) => { const { _sim, _kw, ...r } = o; return r; };

  return {
    mode: "supabase",
    auth: {
      async session() { return (await sb.auth.getSession()).data.session; },
      async signIn(email, password) { must(await sb.auth.signInWithPassword({ email, password })); },
      async signOut() { await sb.auth.signOut(); },
      // بيرجّع true لو دخل على طول، false لو محتاج يأكّد الإيميل الأول
      async signUp(email, password) {
        const d = must(await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } }));
        return !!d.session;
      },
    },
    // الموافقة على الأعضاء (migrations/004): الحالة والقرار في الداتابيز
    async membership() { const rows = must(await sb.rpc("my_membership")); return rows[0] || { status: "pending", is_admin: false }; },
    async listMembers() { return must(await sb.rpc("list_members")); },
    async setMemberStatus(id, status) { must(await sb.rpc("set_member_status", { target: id, new_status: status })); },
    // قايمة المجالات محفوظة في بيانات الحساب نفسه، فبتبان هي هي على كل الأجهزة
    async getDomains() { const u = (await sb.auth.getUser()).data.user; return u?.user_metadata?.domains || null; },
    async setDomains(list) { must(await sb.auth.updateUser({ data: { domains: list } })); },
    async list() { return must(await sb.from("items").select(COLS).order("created_at", { ascending: false })); },
    async add(item) { return must(await sb.from("items").insert(clean(item)).select(COLS).single()); },
    async update(id, patch) { return must(await sb.from("items").update(clean(patch)).eq("id", id).select(COLS).single()); },
    async remove(id) { must(await sb.from("items").delete().eq("id", id)); },
    // الصور: bucket خاص، كل يوزر في فولدر باسم الـ id بتاعه، والعرض بروابط مؤقتة (ساعة)
    async uploadImage(blob) {
      const u = (await sb.auth.getUser()).data.user;
      const path = `${u.id}/${crypto.randomUUID()}.${blob.type.split("/")[1] || "jpg"}`;
      must(await sb.storage.from("images").upload(path, blob, { contentType: blob.type }));
      return path;
    },
    async imageUrls(paths) {
      if (!paths.length) return {};
      const rows = must(await sb.storage.from("images").createSignedUrls(paths, 3600));
      return Object.fromEntries(rows.filter((r) => r.signedUrl).map((r) => [r.path, r.signedUrl]));
    },
    async removeImage(path) { if (path) await sb.storage.from("images").remove([path]); },
    async needsIndex() { return must(await sb.from("items").select(COLS).is("embedding", null)); },
    async search(q, queryEmbedding, filters) {
      const items = await this.list();
      const sims = new Map();
      if (queryEmbedding) {
        const rows = must(await sb.rpc("match_items", { query_embedding: queryEmbedding, match_count: 50 }));
        for (const r of rows) sims.set(r.id, r.similarity);
      }
      return rank(items, q, sims, filters);
    },
    async replaceAll(items) { // استيراد: بيضيف الجديد بس
      const have = new Set((await this.list()).map((x) => x.id));
      const fresh = items.filter((x) => !have.has(x.id)).map(({ embedding, ...r }) => clean(r));
      if (fresh.length) must(await sb.from("items").insert(fresh));
    },
  };
}
