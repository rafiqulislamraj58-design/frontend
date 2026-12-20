# MIS Ruhan Enterprise — Frontend

React 18 + Vite + Tailwind CSS + TanStack Query + react-i18next (বাংলা ডিফল্ট, ইংরেজি)।
কাস্টমার শপ এবং `/admin` প্যানেল — দুটোই এই এক প্রজেক্টে।

## লোকালে চালানো
```bash
npm install
npm run dev        # http://localhost:5173
```
Dev সার্ভার `/api` রিকোয়েস্ট Render ব্যাকএন্ডে প্রক্সি করে। অন্য ব্যাকএন্ডে চালাতে:
`DEV_API_TARGET=http://localhost:5000 npm run dev`
(লোকাল ব্যাকএন্ডের `CLIENT_URL=http://localhost:5173` দিতে ভুলবেন না।)

## Vercel-এ ডিপ্লয়
1. প্রজেক্ট GitHub-এ পুশ করুন (`node_modules`, `dist` ছাড়া — `.gitignore` দেওয়া আছে)।
2. Vercel → **Add New Project** → রিপো বাছুন। Framework: **Vite** (নিজে থেকে ধরবে)। Build: `npm run build`, Output: `dist`।
3. Environment Variable লাগবে না (ডিফল্ট `VITE_API_URL=/api/v1`)।
4. Deploy শেষে আপনার Vercel লিংক (যেমন `https://my-shop.vercel.app`) কপি করুন।
5. **Render-এ ব্যাকএন্ডের Environment Variables আপডেট করুন:**
   - `CLIENT_URL` = আপনার Vercel লিংক (শেষে `/` ছাড়া), কাস্টম ডোমেইন থাকলে কমা দিয়ে সেটাও
   - `TRUST_PROXY` = `1`
   - `COOKIE_SAMESITE` = `lax` (ডিফল্ট) — প্রক্সি ব্যবহার করায় `none` লাগবে না
   - সেভ করে Render সার্ভিস রিডিপ্লয় করুন।

### কীভাবে কাজ করে
`vercel.json` ফ্রন্টএন্ডের `/api/*` রিকোয়েস্ট Render ব্যাকএন্ডে ফরোয়ার্ড করে। ব্রাউজারের চোখে ফ্রন্টএন্ড ও API একই ডোমেইন, তাই HTTP-only কুকি (লগইন) কোনো থার্ড-পার্টি কুকি সমস্যা ছাড়া চলে। ব্যাকএন্ডের URL বদলালে `vercel.json`-এর `destination` বদলাতে হবে।

## অ্যাডমিন
ব্যাকএন্ডে `npm run seed:admin` চালিয়ে অ্যাডমিন বানান, তারপর `/login` পেজ থেকেই লগইন করুন — অ্যাডমিন হলে নিজে থেকে `/admin`-এ চলে যাবে।

## ছবি আপলোড
প্রোডাক্ট/ক্যাটেগরির ছবি ব্যাকএন্ডের ImageKit কনফিগারেশনের ওপর নির্ভর করে। ImageKit কী না থাকলে "ইমেজ আপলোড কনফিগার করা নেই" দেখাবে; বাকি সব কাজ করবে।

## ফোল্ডার
```
src/
  lib/         api (axios + auto refresh), format, বাংলাদেশের বিভাগ/জেলা
  context/     Auth, Toast
  components/  লেআউট, গার্ড, UI, OrderActions
  pages/shop   কাস্টমার পেজ        pages/admin  অ্যাডমিন পেজ (আলাদা chunk)
  i18n/bn.js   বাংলা অনুবাদ (ইংরেজি টেক্সট প্রতিটি t() কলের ভেতরেই আছে)
```
