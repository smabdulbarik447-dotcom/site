// GET /api/users  (অ্যাডমিন; x-admin-key) → উদ্যোক্তা তালিকা + আবেদন সংখ্যা
// POST /api/users {phone, delete:true} → উদ্যোক্তা মুছুন
import { sql, isAdmin, readBody, cors } from '../lib/db.js';

export default async function handler(req, res){
  cors(res);
  if(req.method === 'OPTIONS') return res.status(200).end();
  if(!isAdmin(req)) return res.status(401).json({ error: 'unauthorized' });
  try{
    if(req.method === 'GET'){
      const rows = await sql`
        SELECT u.phone, u.name, u.created_at,
               (SELECT count(*) FROM loans l WHERE l.phone = u.phone) AS loan_count
        FROM users u ORDER BY u.created_at ASC`;
      return res.status(200).json({ ok: true, users: rows });
    }
    if(req.method === 'POST'){
      const { phone, delete: del } = await readBody(req);
      if(del && phone){
        await sql`DELETE FROM users WHERE phone = ${phone}`;
        return res.status(200).json({ ok: true, deleted: true });
      }
      return res.status(400).json({ error: 'bad request' });
    }
    res.status(405).json({ error: 'method' });
  }catch(e){ res.status(500).json({ error: String(e.message || e) }); }
}
