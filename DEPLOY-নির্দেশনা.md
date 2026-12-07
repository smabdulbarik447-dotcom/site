# 🚀 Vercel + Neon-এ লাইভ করার নির্দেশনা

এই গাইড অনুসরণ করলে আপনার সাইট **যেকোনো ডিভাইস থেকে** কাজ করবে — উদ্যোক্তারা তাদের নিজের ফোন থেকে অ্যাকাউন্ট খুলবে, আবেদন করবে, আর আপনি অ্যাডমিন প্যানেল থেকে সব দেখবেন।

---

## ধাপ ১ — Neon ডাটাবেস তৈরি (ফ্রি)

1. যান 👉 https://neon.tech → **Sign up** (GitHub/Google দিয়ে)
2. **Create Project** → একটা নাম দিন (যেমন `ngo-loan`) → Region: `Singapore` (কাছে, দ্রুত) → **Create**
3. প্রজেক্ট খুললে **Connection String** কপি করুন — দেখতে এমন:
   ```
   postgresql://user:password@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
   👉 এটা কোথাও সেভ করে রাখুন, পরে লাগবে।
4. বাম পাশে **SQL Editor** খুলুন → এই ফোল্ডারের **`schema.sql`** ফাইলের সব লেখা কপি করে পেস্ট করুন → **Run**
   (এতে `users`, `loans`, `settings` টেবিল তৈরি হবে।)

---

## ধাপ ২ — কোড GitHub-এ তুলুন

**সহজ উপায় (GitHub Desktop):**
1. https://desktop.github.com থেকে GitHub Desktop নামান
2. **File → Add Local Repository** → এই `site` ফোল্ডারটি দিন → **Create a repository** → **Publish**

**অথবা কমান্ড দিয়ে:**
```bash
cd "C:\Users\MD ABDUL BARIK\Desktop\site"
git init
git add .
git commit -m "NGO loan portal"
# তারপর GitHub-এ একটা repo খুলে:
git remote add origin https://github.com/আপনার-নাম/ngo-loan.git
git push -u origin main
```

---

## ধাপ ৩ — Vercel-এ ডিপ্লয়

1. যান 👉 https://vercel.com → **Sign up** (GitHub দিয়ে লগইন করুন)
2. **Add New → Project** → আপনার GitHub repo (`ngo-loan`) **Import** করুন
3. **Environment Variables** অংশে ৩টি ভেরিয়েবল যোগ করুন:

   | Name | Value |
   |------|-------|
   | `DATABASE_URL` | Neon থেকে কপি করা connection string |
   | `ADMIN_PASSWORD` | আপনার পছন্দের অ্যাডমিন পাসওয়ার্ড (যেমন `MySecret2026`) |
   | `SESSION_SECRET` | যেকোনো লম্বা এলোমেলো লেখা (যেমন `h8Kд2মn...` — অন্তত ২০ অক্ষর) |

4. **Deploy** চাপুন → ১-২ মিনিট অপেক্ষা করুন → একটা লিংক পাবেন (যেমন `https://ngo-loan.vercel.app`) 🎉

---

## ধাপ ৪ — টেবিল নিশ্চিত করা (যদি ধাপ ১-এর SQL না চালান)

ডিপ্লয়ের পর একবার টেবিল তৈরি করতে, ব্রাউজারের Console বা যেকোনো টুল থেকে:
```
POST https://আপনার-সাইট.vercel.app/api/init-db
Header:  x-admin-key: <আপনার ADMIN_PASSWORD>
```
অথবা সহজভাবে — ধাপ ১-এর `schema.sql` চালানো থাকলে কিছুই করতে হবে না।

---

## ধাপ ৫ — ব্যবহার শুরু

- **মূল সাইট:** `https://আপনার-সাইট.vercel.app`
- **উদ্যোক্তা অ্যাপ:** `.../portal.html`
- **অ্যাডমিন:** `.../admin.html` → পাসওয়ার্ড = আপনার `ADMIN_PASSWORD`

অ্যাডমিন প্যানেলে উপরে **🟢 অনলাইন মোড** দেখালে বুঝবেন Neon ডাটাবেসে সব ঠিকভাবে যুক্ত হয়েছে।

প্রথমেই অ্যাডমিন → 🏷️ ব্র্যান্ড, 💰 ঋণ প্যাকেজ, 🏦 পেমেন্ট ও যোগাযোগ ট্যাবে আপনার আসল তথ্য বসিয়ে 💾 সেভ করুন।

---

## 💡 লোকালে টেস্ট (ডাটাবেস ছাড়া)
`admin.html` / `portal.html` লোকাল সার্ভারে খুললে **🟡 লোকাল মোডে** চলবে (শুধু সেই ব্রাউজারে) — ডিজাইন দেখার জন্য ঠিক আছে।

## ⚠️ নিরাপত্তা
- `ADMIN_PASSWORD` ও `SESSION_SECRET` কখনো কাউকে দেবেন না, GitHub-এ তুলবেন না (এগুলো শুধু Vercel-এর ENV-এ থাকে)।
- পাসওয়ার্ড ডাটাবেসে হ্যাশ করে রাখা হয় (pbkdf2), প্লেইন টেক্সটে নয়।
- আসল NGO ঋণ কার্যক্রমের জন্য বাংলাদেশে **MRA** অনুমোদন লাগে — নিশ্চিত হয়ে নেবেন।
