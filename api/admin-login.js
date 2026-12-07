// POST /api/admin-login  {pass}  → সফল হলে key ফেরত (পরবর্তী অ্যাডমিন কলে x-admin-key হেডারে পাঠান)
import { checkAdminPass, readBody, cors } from '../lib/db.js';

export default async function handler(req, res){
  cors(res);
  if(req.method === 'OPTIONS') return res.status(200).end();
  if(req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const { pass } = await readBody(req);
  if(checkAdminPass(pass)) return res.status(200).json({ ok: true, key: String(pass) });
  return res.status(401).json({ error: 'ভুল পাসওয়ার্ড।' });
}
