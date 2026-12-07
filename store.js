// ============================================================
//  store.js — ডেটা অ্যাডাপ্টার (Neon API অথবা লোকাল localStorage)
//  • Vercel-এ /api কাজ করলে → Neon ডাটাবেস (সব ডিভাইসে শেয়ার)
//  • কাজ না করলে (লোকাল preview) → localStorage (শুধু এই ব্রাউজারে)
//  সব data ফাংশন async — await দিয়ে কল করুন।
// ============================================================

// ---------- ব্যাকএন্ড শনাক্তকরণ ----------
var _backend = null;
async function backend(){
  if(_backend) return _backend;
  try{
    var r = await fetch('/api/settings', { method: 'GET' });
    _backend = r.ok ? 'api' : 'local';
  }catch(e){ _backend = 'local'; }
  return _backend;
}

async function fetchJSON(url, opts){
  var r = await fetch(url, opts || {});
  var j = {};
  try{ j = await r.json(); }catch(e){}
  if(!r.ok) throw new Error(j.error || ('ত্রুটি (' + r.status + ')'));
  return j;
}

// ---------- ক্লায়েন্ট সেশন (উদ্যোক্তা) ----------
function setClientSession(user, token){
  localStorage.setItem('portal_session', user.phone);
  localStorage.setItem('portal_name', user.name || '');
  if(token) localStorage.setItem('portal_token', token);
}
function sessionPhone(){ return localStorage.getItem('portal_session'); }
function sessionName(){ return localStorage.getItem('portal_name') || ''; }
function sessionToken(){ return localStorage.getItem('portal_token') || ''; }
function clearSession(){ localStorage.removeItem('portal_session'); localStorage.removeItem('portal_name'); localStorage.removeItem('portal_token'); }
function currentUser(){ var p = sessionPhone(); return p ? { phone: p, name: sessionName() } : null; }
function userHeaders(){ return { 'x-phone': sessionPhone() || '', 'x-token': sessionToken() || '' }; }

// ---------- অ্যাডমিন সেশন ----------
function setAdminKey(k){ sessionStorage.setItem('admin_key', k); }
function getAdminKey(){ return sessionStorage.getItem('admin_key') || ''; }
function clearAdminKey(){ sessionStorage.removeItem('admin_key'); }
function adminHeaders(){ return { 'x-admin-key': getAdminKey() }; }

// ---------- লোকাল স্টোরেজ হেল্পার ----------
function _lsGet(k){ try{ return JSON.parse(localStorage.getItem(k) || '[]'); }catch(e){ return []; } }
function _lsSet(k, v){ localStorage.setItem(k, JSON.stringify(v)); }

// ============================================================
//  ইউনিফায়েড DB API
// ============================================================
var DB = {

  // ----- উদ্যোক্তা register -----
  async register(name, phone, pass){
    if(await backend() === 'api'){
      var j = await fetchJSON('/api/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name, phone, pass }) });
      setClientSession(j.user, j.token);
      return j.user;
    }
    // local
    var users = _lsGet('portal_users');
    if(users.find(u=>u.phone===phone.trim())) throw new Error('এই নম্বরে অ্যাকাউন্ট আছে — লগইন করুন।');
    var u = { phone: phone.trim(), name: name.trim(), pass: pass, createdAt: new Date().toISOString() };
    users.push(u); _lsSet('portal_users', users);
    setClientSession(u, 'local');
    return u;
  },

  // ----- উদ্যোক্তা login -----
  async login(phone, pass){
    if(await backend() === 'api'){
      var j = await fetchJSON('/api/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ phone, pass }) });
      setClientSession(j.user, j.token);
      return j.user;
    }
    var users = _lsGet('portal_users');
    var u = users.find(x=>x.phone===(phone||'').trim());
    if(!u) throw new Error('এই নম্বরে অ্যাকাউন্ট নেই।');
    if(u.pass !== pass) throw new Error('ভুল পাসওয়ার্ড।');
    setClientSession(u, 'local');
    return u;
  },

  // ----- নিজের ঋণ (উদ্যোক্তা) -----
  async myLoans(){
    if(await backend() === 'api'){
      var j = await fetchJSON('/api/loans', { headers: userHeaders() });
      return j.loans || [];
    }
    return _lsGet('loan_applications').filter(l=>l.phone===sessionPhone());
  },

  // ----- নতুন আবেদন -----
  async createLoan(loan){
    if(await backend() === 'api'){
      var j = await fetchJSON('/api/loans', { method:'POST', headers: Object.assign({'Content-Type':'application/json'}, userHeaders()), body: JSON.stringify({ loan }) });
      return j.appId;
    }
    loan.phone = sessionPhone();
    if(!loan.appId) loan.appId = 'AAF-' + Math.floor(100000 + Math.random()*900000);
    if(!loan.status) loan.status = 'নতুন';
    if(!loan.time) loan.time = new Date().toISOString();
    var all = _lsGet('loan_applications'); all.push(loan); _lsSet('loan_applications', all);
    return loan.appId;
  },

  // ----- সব ঋণ (অ্যাডমিন) -----
  async allLoans(){
    if(await backend() === 'api'){
      var j = await fetchJSON('/api/loans', { headers: adminHeaders() });
      return j.loans || [];
    }
    return _lsGet('loan_applications');
  },

  // ----- ঋণ আপডেট (অ্যাডমিন) -----
  async updateLoan(appId, changes){
    if(await backend() === 'api'){
      await fetchJSON('/api/loan-update', { method:'POST', headers: Object.assign({'Content-Type':'application/json'}, adminHeaders()), body: JSON.stringify({ appId, changes }) });
      return true;
    }
    var all = _lsGet('loan_applications');
    var i = all.findIndex(l=>l.appId===appId);
    if(i<0) return false;
    Object.assign(all[i], changes); _lsSet('loan_applications', all);
    return true;
  },

  // ----- ঋণ মুছুন (অ্যাডমিন) -----
  async deleteLoan(appId){
    if(await backend() === 'api'){
      await fetchJSON('/api/loan-update', { method:'POST', headers: Object.assign({'Content-Type':'application/json'}, adminHeaders()), body: JSON.stringify({ appId, delete:true }) });
      return true;
    }
    _lsSet('loan_applications', _lsGet('loan_applications').filter(l=>l.appId!==appId));
    return true;
  },

  // ----- উদ্যোক্তা তালিকা (অ্যাডমিন) -----
  async users(){
    if(await backend() === 'api'){
      var j = await fetchJSON('/api/users', { headers: adminHeaders() });
      return (j.users || []).map(u=>({ phone:u.phone, name:u.name, createdAt:u.created_at, loanCount: Number(u.loan_count||0) }));
    }
    var loans = _lsGet('loan_applications');
    return _lsGet('portal_users').map(u=>({ phone:u.phone, name:u.name, createdAt:u.createdAt, loanCount: loans.filter(l=>l.phone===u.phone).length }));
  },

  async deleteUser(phone){
    if(await backend() === 'api'){
      await fetchJSON('/api/users', { method:'POST', headers: Object.assign({'Content-Type':'application/json'}, adminHeaders()), body: JSON.stringify({ phone, delete:true }) });
      return true;
    }
    _lsSet('portal_users', _lsGet('portal_users').filter(u=>u.phone!==phone));
    return true;
  },

  // ----- অ্যাডমিন লগইন -----
  async adminLogin(pass){
    if(await backend() === 'api'){
      var j = await fetchJSON('/api/admin-login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ pass }) });
      setAdminKey(j.key);
      return true;
    }
    var s = await DB.getSettings();
    if(pass === (s.adminPass || 'admin123')){ setAdminKey('local'); return true; }
    throw new Error('ভুল পাসওয়ার্ড।');
  },

  // ----- সেটিংস -----
  async getSettings(){
    var over = {};
    if(await backend() === 'api'){
      try{ var j = await fetchJSON('/api/settings'); over = j.settings || {}; }catch(e){ over = {}; }
    }else{
      try{ over = JSON.parse(localStorage.getItem('site_settings') || '{}'); }catch(e){ over = {}; }
    }
    return Object.assign({}, DEFAULT_SETTINGS, over);
  },

  async saveSettings(obj){
    if(await backend() === 'api'){
      await fetchJSON('/api/settings', { method:'POST', headers: Object.assign({'Content-Type':'application/json'}, adminHeaders()), body: JSON.stringify({ settings: obj }) });
      return true;
    }
    localStorage.setItem('site_settings', JSON.stringify(obj));
    return true;
  },

  resetSettingsLocal(){ localStorage.removeItem('site_settings'); }
};

// ============================================================
//  বিশুদ্ধ হেল্পার (নম্বর / তারিখ / কিস্তি)
// ============================================================
function bn(n){ return String(n).replace(/[0-9]/g, d=>'০১২৩৪৫৬৭৮৯'[d]); }
function taka(n){ var v=Number(n)||0; return '৳'+bn(v.toLocaleString('en-US')); }
function fmtDate(x){ if(!x) return '—'; var d=new Date(x); if(isNaN(d)) return String(x); return bn(d.getDate())+'/'+bn(d.getMonth()+1)+'/'+bn(d.getFullYear()); }
function fmtDateTime(x){ if(!x) return '—'; var d=new Date(x); if(isNaN(d)) return String(x); return fmtDate(x)+' '+bn(('0'+d.getHours()).slice(-2))+':'+bn(('0'+d.getMinutes()).slice(-2)); }

function genSchedule(total, months, startDate){
  total=Number(total)||0; months=Number(months)||1;
  var per=Math.floor(total/months), start=new Date(startDate||Date.now()), sch=[];
  for(var i=1;i<=months;i++){
    var due=new Date(start.getFullYear(), start.getMonth()+i, start.getDate());
    var amt=(i===months) ? (total-per*(months-1)) : per;
    sch.push({ no:i, dueDate:due.toISOString().slice(0,10), amount:amt, paid:false, paidDate:null });
  }
  return sch;
}
function outstanding(l){ if(!l||!l.schedule) return 0; return l.schedule.filter(s=>!s.paid).reduce((a,s)=>a+Number(s.amount),0); }
function paidTotal(l){ if(!l||!l.schedule) return 0; return l.schedule.filter(s=>s.paid).reduce((a,s)=>a+Number(s.amount),0); }
function nextDue(l){ if(!l||!l.schedule) return null; return l.schedule.find(s=>!s.paid) || null; }
function statusColor(st){
  switch(st){
    case 'অনুমোদিত': return {bg:'#dcfce7', fg:'#15803d'};
    case 'বাতিল':    return {bg:'#fee2e2', fg:'#b91c1c'};
    case 'পরিশোধিত': return {bg:'#dbeafe', fg:'#1d4ed8'};
    default:         return {bg:'#fef3c7', fg:'#b45309'};
  }
}
