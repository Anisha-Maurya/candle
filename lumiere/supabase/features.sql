-- Run once in Supabase SQL Editor.
alter table reviews add column if not exists author_name text;
create unique index if not exists one_review_per_user on reviews(user_id, product_id);
create table if not exists subscribers(email text primary key, created_at timestamptz default now());
alter table subscribers enable row level security;
create policy "anyone subscribes" on subscribers for insert to anon, authenticated with check (email ~ '^\S+@\S+\.\S+$');
create policy "admin reads subscribers" on subscribers for select using (is_admin());
grant insert on subscribers to anon, authenticated; grant select on subscribers to authenticated; grant all on subscribers to service_role;

-- Marks an order paid exactly once and reduces stock (used by verify-payment AND the webhook).
create or replace function mark_paid(oid text, pid text) returns bool language plpgsql security definer as $$
declare v uuid; begin
  update orders set payment_status='paid', razorpay_payment_id=pid where razorpay_order_id=oid and payment_status<>'paid' returning id into v;
  if v is null then return false; end if;
  update products p set stock=greatest(p.stock-i.qty,0) from order_items i where i.order_id=v and p.id=i.product_id;
  return true; end $$;
revoke execute on function mark_paid(text,text) from public, anon, authenticated;
grant execute on function mark_paid(text,text) to service_role;
revoke execute on function decrement_stock(uuid,int) from public, anon, authenticated;  -- earlier function: lock it down
grant execute on function decrement_stock(uuid,int) to service_role;

-- Contact details + social links shown in footer and Contact page. EDIT THESE VALUES.
insert into site_content(key,value) values
('contact','{"address":"","email":"","phone":""}'),
('socials','{"instagram":"","pinterest":"","facebook":""}')
on conflict (key) do nothing;
