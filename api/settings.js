// GET  /api/settings            → সেটিংস (public)
// POST /api/settings  {settings} → সেটিংস সেভ (অ্যাডমিন; হেডার x-admin-key)
import { sql, isAdmin, readBody, cors } from '../lib/db.js';

export default async function handler(req, res){
  cors(res);
  if(req.method === 'OPTIONS') return res.status(200).end();
  try{
    if(req.method === 'GET'){
      const r = await sql`SELECT data FROM settings WHERE id = 1`;
      return res.status(200).json({ ok: true, settings: r.length ? r[0].data : {} });
    }
    if(req.method === 'POST'){
      if(!isAdmin(req)) return res.status(401).json({ error: 'unauthorized' });
      const body = await readBody(req);
      const data = body.settings || {};
      await sql`INSERT INTO settings (id, data) VALUES (1, ${JSON.stringify(data)}::jsonb)
                ON CONFLICT (id) DO UPDATE SET data = ${JSON.stringify(data)}::jsonb`;
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'method' });
  }catch(e){ res.status(500).json({ error: String(e.message || e) }); }
}
