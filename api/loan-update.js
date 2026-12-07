// POST /api/loan-update  {appId, changes}   (অ্যাডমিন; x-admin-key)
//      - changes merge করে loans.data ও status আপডেট করে
// POST /api/loan-update  {appId, delete:true} (অ্যাডমিন) → মুছে ফেলে
import { sql, isAdmin, readBody, cors } from '../lib/db.js';

export default async function handler(req, res){
  cors(res);
  if(req.method === 'OPTIONS') return res.status(200).end();
  if(req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if(!isAdmin(req)) return res.status(401).json({ error: 'unauthorized' });
  try{
    const { appId, changes, delete: del } = await readBody(req);
    if(!appId) return res.status(400).json({ error: 'appId প্রয়োজন' });

    if(del){
      await sql`DELETE FROM loans WHERE app_id = ${appId}`;
      return res.status(200).json({ ok: true, deleted: true });
    }

    const r = await sql`SELECT data FROM loans WHERE app_id = ${appId}`;
    if(!r.length) return res.status(404).json({ error: 'আবেদন পাওয়া যায়নি' });
    const merged = Object.assign({}, r[0].data, changes || {});
    const status = merged.status || 'নতুন';
    await sql`UPDATE loans SET data = ${JSON.stringify(merged)}::jsonb, status = ${status}, updated_at = now()
              WHERE app_id = ${appId}`;
    res.status(200).json({ ok: true });
  }catch(e){ res.status(500).json({ error: String(e.message || e) }); }
}
