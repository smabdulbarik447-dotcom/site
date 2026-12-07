// POST /api/login  {phone, pass}
import { sql, verifyPass, tokenFor, readBody, cors } from '../lib/db.js';

export default async function handler(req, res){
  cors(res);
  if(req.method === 'OPTIONS') return res.status(200).end();
  if(req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try{
    const { phone, pass } = await readBody(req);
    const r = await sql`SELECT phone, name, pass_hash FROM users WHERE phone = ${String(phone || '').trim()}`;
    if(!r.length) return res.status(404).json({ error: 'এই নম্বরে অ্যাকাউন্ট নেই।' });
    if(!verifyPass(pass, r[0].pass_hash)) return res.status(401).json({ error: 'ভুল পাসওয়ার্ড।' });
    res.status(200).json({ ok: true, user: { phone: r[0].phone, name: r[0].name }, token: tokenFor(r[0].phone) });
  }catch(e){ res.status(500).json({ error: String(e.message || e) }); }
}
