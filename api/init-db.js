// POST /api/init-db — টেবিল তৈরি করে (একবার চালান)। হেডার: x-admin-key
import { sql, isAdmin, cors } from '../lib/db.js';

export default async function handler(req, res){
  cors(res);
  if(req.method === 'OPTIONS') return res.status(200).end();
  if(!isAdmin(req)) return res.status(401).json({ error: 'unauthorized' });
  try{
    await sql`CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY, phone TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
      pass_hash TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS loans (
      id SERIAL PRIMARY KEY, app_id TEXT UNIQUE NOT NULL, phone TEXT NOT NULL,
      status TEXT DEFAULT 'নতুন', data JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now())`;
    await sql`CREATE INDEX IF NOT EXISTS idx_loans_phone ON loans(phone)`;
    await sql`CREATE TABLE IF NOT EXISTS settings (id INT PRIMARY KEY DEFAULT 1, data JSONB NOT NULL DEFAULT '{}'::jsonb)`;
    await sql`INSERT INTO settings (id, data) VALUES (1, '{}'::jsonb) ON CONFLICT (id) DO NOTHING`;
    res.status(200).json({ ok: true, message: 'টেবিল তৈরি সম্পন্ন' });
  }catch(e){ res.status(500).json({ error: String(e.message || e) }); }
}
