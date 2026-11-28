-- Run in Supabase SQL editor. Then promote yourself: update profiles set role='admin' where id='<your-user-uuid>';
create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, phone text, role text not null default 'customer');
create table categories(id serial primary key, name text not null, slug text unique not null, description text, image_url text);
create table products(id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null, description text, notes text,
  price numeric(10,2) not null check(price>=0), stock int not null default 0 check(stock>=0), image_url text, image_url2 text,
  category_id int references categories, is_new bool default false, is_bestseller bool default false, is_active bool default true, created_at timestamptz default now());
create table wishlist(user_id uuid references auth.users on delete cascade, product_id uuid references products on delete cascade, primary key(user_id,product_id));
create table addresses(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, line1 text not null, city text not null, state text, pincode text not null, phone text);
create table orders(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users, total numeric(10,2) not null,
  status text not null default 'placed', payment_status text not null default 'pending', razorpay_order_id text, razorpay_payment_id text, address jsonb, created_at timestamptz default now());
create table order_items(id uuid primary key default gen_random_uuid(), order_id uuid references orders on delete cascade, product_id uuid references products, name text, price numeric(10,2), qty int check(qty>0));
create table reviews(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users, product_id uuid references products on delete cascade, rating int check(rating between 1 and 5), body text, created_at timestamptz default now());
create table site_content(key text primary key, value jsonb not null); -- hero, brand, contact, theme, socials...

create function is_admin() returns bool language sql security definer stable as $$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create function handle_new_user() returns trigger language plpgsql security definer as $$ begin insert into profiles(id,full_name) values(new.id,new.raw_user_meta_data->>'full_name'); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();
create function decrement_stock(pid uuid, n int) returns void language sql security definer as $$ update products set stock=greatest(stock-n,0) where id=pid $$;
revoke execute on function decrement_stock from anon, authenticated; -- service role only

alter table profiles enable row level security; alter table categories enable row level security; alter table products enable row level security;
alter table wishlist enable row level security; alter table addresses enable row level security; alter table orders enable row level security;
alter table order_items enable row level security; alter table reviews enable row level security; alter table site_content enable row level security;

create policy "own profile read" on profiles for select using(id=auth.uid() or is_admin());
create policy "own profile update" on profiles for update using(id=auth.uid()) with check(id=auth.uid() and role=(select role from profiles where id=auth.uid()));
create policy "public read cats" on categories for select using(true);
create policy "admin cats" on categories for all using(is_admin()) with check(is_admin());
create policy "public read products" on products for select using(is_active or is_admin());
create policy "admin products" on products for all using(is_admin()) with check(is_admin());
create policy "own wishlist" on wishlist for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "own addresses" on addresses for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "own orders read" on orders for select using(user_id=auth.uid() or is_admin());
create policy "admin orders update" on orders for update using(is_admin());   -- inserts happen server-side only
create policy "own items read" on order_items for select using(exists(select 1 from orders o where o.id=order_id and (o.user_id=auth.uid() or is_admin())));
create policy "public read reviews" on reviews for select using(true);
create policy "auth write review" on reviews for insert with check(user_id=auth.uid());
create policy "own/admin delete review" on reviews for delete using(user_id=auth.uid() or is_admin());
create policy "public read content" on site_content for select using(true);
create policy "admin content" on site_content for all using(is_admin()) with check(is_admin());

insert into storage.buckets(id,name,public) values('product-images','product-images',true) on conflict do nothing;
create policy "public read images" on storage.objects for select using(bucket_id='product-images');
create policy "admin write images" on storage.objects for all using(bucket_id='product-images' and is_admin()) with check(bucket_id='product-images' and is_admin());

insert into categories(name,slug,description) values('Floral & Romantic','floral','Soft, romantic florals'),('Fresh & Citrus','citrus','Bright and energising'),('Warm & Woody','woody','Deep, earthy warmth'),('Sweet & Vanilla','vanilla','Cosy and comforting'),('Calm & Relaxing','calm','For peaceful evenings'),('Gift Something Special','gifts','Thoughtful gift sets');
insert into products(name,slug,description,notes,price,stock,category_id,is_new,is_bestseller) values
('Rose Petal Glow','rose-petal-glow','Hand-poured soy candle.','Rose, peony, musk',699,30,1,true,false),
('Lemon Zest Morning','lemon-zest','Sunny citrus candle.','Lemon, bergamot, mint',549,40,2,true,true),
('Cedar & Smoke','cedar-smoke','Warm woody candle.','Cedar, amber, sandalwood',799,25,3,false,true),
('Vanilla Bean Cloud','vanilla-cloud','Creamy vanilla candle.','Vanilla, tonka, caramel',649,50,4,false,true);
