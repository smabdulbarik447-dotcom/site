// lib/db.js — Neon সংযোগ ও সহায়ক ফাংশন (সার্ভার সাইড, Vercel)
import { neon } from '@neondatabase/serverless';
import crypto from 'crypto';

export const sql = neon(process.env.DATABASE_URL);

const SECRET = process.env.SESSION_SECRET || 'change-this-secret-in-vercel';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// ---------- পাসওয়ার্ড হ্যাশ ----------
export function hashPass(p){
  const salt = crypto.randomBytes(16).toString('hex');
  const h = crypto.pbkdf2Sync(String(p), salt, 100000, 32, 'sha256').toString('hex');
  return salt + '$' + h;
}
export function verifyPass(p, stored){
  try{
    const [salt, h] = String(stored).split('$');
    const h2 = crypto.pbkdf2Sync(String(p), salt, 100000, 32, 'sha256').toString('hex');
    return crypto.timingSafeEqual(Buffer.from(h), Buffer.from(h2));
  }catch(e){ return false; }
}

// ---------- উদ্যোক্তা টোকেন (HMAC) ----------
export function tokenFor(phone){
  return crypto.createHmac('sha256', SECRET).update(String(phone)).digest('hex');
}
export function checkToken(phone, token){
  if(!phone || !token) return false;
  try{ return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(tokenFor(phone))); }
  catch(e){ return false; }
}

// ---------- অ্যাডমিন যাচাই ----------
export function checkAdminPass(p){ return String(p) === ADMIN_PASSWORD; }
export function isAdmin(req){ return checkAdminPass(req.headers['x-admin-key'] || ''); }

// ---------- বডি পার্স (fallback) ----------
export async function readBody(req){
  if(req.body && typeof req.body === 'object') return req.body;
  if(typeof req.body === 'string'){ try{ return JSON.parse(req.body); }catch(e){ return {}; } }
  return await new Promise((resolve)=>{
    let d='';
    req.on('data', c=> d+=c);
    req.on('end', ()=>{ try{ resolve(d?JSON.parse(d):{}); }catch(e){ resolve({}); } });
    req.on('error', ()=> resolve({}));
  });
}

// ---------- CORS / সাধারণ হেডার ----------
export function cors(res){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-key, x-phone, x-token');
}
