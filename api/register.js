// POST /api/register  {name, phone, pass}
import { sql, hashPass, tokenFor, readBody, cors } from '../lib/db.js';

export default async function handler(req, res){
  cors(res);
  if(req.method === 'OPTIONS') return res.status(200).end();
  if(req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try{
    const { name, phone, pass } = await readBody(req);
    if(!name || !phone || !pass || String(pass).length < 4)
      return res.status(400).json({ error: 'সব ঘর পূরণ করুন, পাসওয়ার্ড কমপক্ষে ৪ অক্ষর।' });
    const ex = await sql`SELECT 1 FROM users WHERE phone = ${String(phone).trim()}`;
    if(ex.length) return res.status(409).json({ error: 'এই নম্বরে অ্যাকাউন্ট আছে — লগইন করুন।' });
    await sql`INSERT INTO users (phone, name, pass_hash)
              VALUES (${String(phone).trim()}, ${String(name).trim()}, ${hashPass(pass)})`;
    const p = String(phone).trim();
    res.status(200).json({ ok: true, user: { phone: p, name: String(name).trim() }, token: tokenFor(p) });
  }catch(e){ res.status(500).json({ error: String(e.message || e) }); }
}
