# Lumière Candles — React + Tailwind + Supabase + Razorpay

## Setup
1. `npm install`
2. Create a Supabase project; run `supabase/schema.sql` in the SQL editor (tables, RLS, storage bucket, sample data).
3. `cp .env.example .env` and fill in values (Supabase URL/anon key, Razorpay test key id).
4. `npm run dev` (use `vercel dev` to also run the `/api` functions locally).
5. Sign up on the site, then in SQL: `update profiles set role='admin' where id='<your user id>';`

## Edit content (until the admin UI exists)
- Products/categories: Supabase Table Editor -> `products`, `categories`. Upload images to Storage bucket `product-images`, paste the public URL into `image_url`.
- Hero: `site_content` row `key='hero'`, value `{"title":"..","accent":"..","text":"..","image":"https://.."}`.
- Colours/fonts: CSS variables at the top of `src/index.css`.

## Deploy
Push to GitHub -> import in Vercel -> add ALL variables from `.env.example` (service role + Razorpay secret are server-only) -> deploy. `vercel.json` handles refresh routing.

## Still needs your credentials / not yet built
Supabase project, Razorpay keys (test mode first), Razorpay webhook endpoint, admin dashboard, theme editor, profile/orders pages, reviews UI, gift finder, testimonials, story section.


