// GET  /api/loans
//      - অ্যাডমিন (x-admin-key) → সব আবেদন
//      - উদ্যোক্তা (x-phone + x-token) → নিজের আবেদন
// POST /api/loans  {loan}  → নতুন আবেদন (x-phone + x-token আবশ্যক)
import { sql, isAdmin, checkToken, readBody, cors } from '../lib/db.js';

function shape(row){
  const d = row.data || {};
  return Object.assign({}, d, { appId: row.app_id, phone: row.phone, status: row.status });
}

export default async function handler(req, res){
  cors(res);
  if(req.method === 'OPTIONS') return res.status(200).end();
  try{
    if(req.method === 'GET'){
      if(isAdmin(req)){
        const rows = await sql`SELECT app_id, phone, status, data FROM loans ORDER BY created_at ASC`;
        return res.status(200).json({ ok: true, loans: rows.map(shape) });
      }
      const phone = req.headers['x-phone'] || '';
      const token = req.headers['x-token'] || '';
      if(!checkToken(phone, token)) return res.status(401).json({ error: 'unauthorized' });
      const rows = await sql`SELECT app_id, phone, status, data FROM loans WHERE phone = ${phone} ORDER BY created_at ASC`;
      return res.status(200).json({ ok: true, loans: rows.map(shape) });
    }

    if(req.method === 'POST'){
      const phone = req.headers['x-phone'] || '';
      const token = req.headers['x-token'] || '';
      if(!checkToken(phone, token)) return res.status(401).json({ error: 'unauthorized' });
      const body = await readBody(req);
      const loan = body.loan || {};
      loan.phone = phone;
      if(!loan.appId) loan.appId = 'AAF-' + Math.floor(100000 + Math.random() * 900000);
      if(!loan.status) loan.status = 'নতুন';
      if(!loan.time) loan.time = new Date().toISOString();
      await sql`INSERT INTO loans (app_id, phone, status, data)
                VALUES (${loan.appId}, ${phone}, ${loan.status}, ${JSON.stringify(loan)}::jsonb)`;
      return res.status(200).json({ ok: true, appId: loan.appId });
    }

    res.status(405).json({ error: 'method' });
  }catch(e){ res.status(500).json({ error: String(e.message || e) }); }
}
