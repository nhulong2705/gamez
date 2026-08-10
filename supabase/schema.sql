-- =========================================================================
-- VPP Minh Kim — Supabase (Postgres) schema
--
-- Run this once against a fresh Supabase project: SQL Editor > New query >
-- paste this whole file > Run. Safe to re-run (uses IF NOT EXISTS / CREATE
-- OR REPLACE throughout) except for the seed INSERTs at the bottom, which
-- you should remove or edit after the first run.
--
-- Mirrors the data model documented in CLAUDE.md §"Data model": one table
-- per former localStorage/window.storage key, with the nested arrays
-- (order.items/payments/returns, purchaseOrder.items/payments) split into
-- proper child tables with foreign keys.
-- =========================================================================

create extension if not exists "pgcrypto";

-- -------------------------------------------------------------------------
-- staff — one row per login, id = the matching auth.users.id (Supabase Auth
-- owns the password; this table only carries the app-level profile + role).
-- Replaces the old plaintext-PIN `staff` array entirely.
-- -------------------------------------------------------------------------
create table if not exists staff (
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text not null,
  role       text not null check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

create table if not exists business_settings (
  id             int primary key default 1 check (id = 1), -- singleton row
  name           text not null default 'HỘ KINH DOANH VPP MINH KIM',
  address        text not null default '',
  tax_code       text not null default '',
  representative text not null default '',
  updated_at     timestamptz not null default now()
);
insert into business_settings (id) values (1) on conflict (id) do nothing;

create table if not exists products (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  sku        text unique,
  category   text not null default '',
  price      numeric not null default 0,
  cost       numeric not null default 0,
  quantity   int not null default 0,
  unit       text not null default 'cái',
  image_url  text,
  created_at timestamptz not null default now()
);

create table if not exists customers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text not null default '',
  address    text not null default '',
  note       text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists suppliers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text not null default '',
  address    text not null default '',
  note       text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists promotions (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique,
  type       text not null check (type in ('percent', 'fixed')),
  value      numeric not null default 0,
  active     boolean not null default true,
  note       text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  customer_id uuid references customers (id) on delete set null,
  order_date  timestamptz not null default now(),
  subtotal    numeric not null default 0,
  promo_code  text,
  discount    numeric not null default 0,
  total       numeric not null default 0,
  status      text not null default 'Đang xử lý'
                check (status in ('Đang xử lý', 'Hoàn thành', 'Đã hủy')),
  note        text not null default '',
  channel     text not null default 'Tại quầy'
                check (channel in ('Tại quầy', 'Website online')),
  address     text not null default '',
  created_by  uuid references staff (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references orders (id) on delete cascade,
  product_id uuid references products (id) on delete set null,
  name       text not null,
  price      numeric not null default 0,
  qty        int not null default 0
);

create table if not exists order_payments (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references orders (id) on delete cascade,
  payment_date timestamptz not null default now(),
  amount       numeric not null default 0,
  note         text not null default ''
);

create table if not exists order_returns (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid not null references orders (id) on delete cascade,
  return_date     timestamptz not null default now(),
  type            text not null check (type in ('Trả hàng', 'Đổi hàng')),
  return_amount   numeric not null default 0,
  exchange_amount numeric not null default 0,
  net_adjustment  numeric not null default 0,
  note            text not null default '',
  items           jsonb not null default '[]',
  exchange_items  jsonb not null default '[]'
);

create table if not exists purchase_orders (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  supplier_id uuid references suppliers (id) on delete set null,
  order_date  timestamptz not null default now(),
  total       numeric not null default 0,
  status      text not null default 'Đã nhận hàng',
  note        text not null default '',
  created_by  uuid references staff (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists po_items (
  id         uuid primary key default gen_random_uuid(),
  po_id      uuid not null references purchase_orders (id) on delete cascade,
  product_id uuid references products (id) on delete set null,
  name       text not null,
  cost       numeric not null default 0,
  qty        int not null default 0
);

create table if not exists po_payments (
  id           uuid primary key default gen_random_uuid(),
  po_id        uuid not null references purchase_orders (id) on delete cascade,
  payment_date timestamptz not null default now(),
  amount       numeric not null default 0,
  note         text not null default ''
);

create index if not exists idx_order_items_order_id on order_items (order_id);
create index if not exists idx_order_payments_order_id on order_payments (order_id);
create index if not exists idx_order_returns_order_id on order_returns (order_id);
create index if not exists idx_orders_customer_id on orders (customer_id);
create index if not exists idx_po_items_po_id on po_items (po_id);
create index if not exists idx_po_payments_po_id on po_payments (po_id);
create index if not exists idx_purchase_orders_supplier_id on purchase_orders (supplier_id);

-- =========================================================================
-- Row Level Security
--
-- Every table is only reachable by logged-in staff (no anonymous access —
-- unlike the old artifact, which had no server-side check at all). Modules
-- the original nav restricted to "admin" (Nhập hàng/Purchasing, Khuyến
-- mãi/Promotions write access, Nhân viên/Staff, Business settings write)
-- are enforced here too, not just hidden in the UI — see CLAUDE.md's
-- security note on why UI-only role checks were not enough.
-- =========================================================================

create or replace function is_staff() returns boolean
  language sql security definer stable set search_path = public as $$
  select exists (select 1 from staff where id = auth.uid());
$$;

create or replace function is_admin() returns boolean
  language sql security definer stable set search_path = public as $$
  select exists (select 1 from staff where id = auth.uid() and role = 'admin');
$$;

alter table staff enable row level security;
alter table business_settings enable row level security;
alter table products enable row level security;
alter table customers enable row level security;
alter table suppliers enable row level security;
alter table promotions enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_payments enable row level security;
alter table order_returns enable row level security;
alter table purchase_orders enable row level security;
alter table po_items enable row level security;
alter table po_payments enable row level security;

-- staff: everyone can read their own row (needed right after login to learn
-- their own role); only admins can read the full roster or write.
drop policy if exists staff_select on staff;
create policy staff_select on staff for select
  using (id = auth.uid() or is_admin());
drop policy if exists staff_write on staff;
create policy staff_write on staff for all
  using (is_admin()) with check (is_admin());

drop policy if exists bizinfo_select on business_settings;
create policy bizinfo_select on business_settings for select using (is_staff());
drop policy if exists bizinfo_write on business_settings;
create policy bizinfo_write on business_settings for update
  using (is_admin()) with check (is_admin());

-- products, customers, orders + children: any logged-in staff (admin or
-- staff role) can read/write — matches the original app, where both roles
-- shared the till.
drop policy if exists products_all on products;
create policy products_all on products for all using (is_staff()) with check (is_staff());
drop policy if exists customers_all on customers;
create policy customers_all on customers for all using (is_staff()) with check (is_staff());
drop policy if exists orders_all on orders;
create policy orders_all on orders for all using (is_staff()) with check (is_staff());
drop policy if exists order_items_all on order_items;
create policy order_items_all on order_items for all using (is_staff()) with check (is_staff());
drop policy if exists order_payments_all on order_payments;
create policy order_payments_all on order_payments for all using (is_staff()) with check (is_staff());
drop policy if exists order_returns_all on order_returns;
create policy order_returns_all on order_returns for all using (is_staff()) with check (is_staff());

-- promotions: any staff can read (needed to validate a discount code at
-- checkout) but only admins manage them.
drop policy if exists promotions_select on promotions;
create policy promotions_select on promotions for select using (is_staff());
drop policy if exists promotions_write on promotions;
create policy promotions_write on promotions for insert with check (is_admin());
drop policy if exists promotions_update on promotions;
create policy promotions_update on promotions for update using (is_admin()) with check (is_admin());
drop policy if exists promotions_delete on promotions;
create policy promotions_delete on promotions for delete using (is_admin());

-- purchasing (suppliers, purchase orders + children): admin-only, matching
-- the "Nhập hàng" nav item's roles: ["admin"].
drop policy if exists suppliers_all on suppliers;
create policy suppliers_all on suppliers for all using (is_admin()) with check (is_admin());
drop policy if exists purchase_orders_all on purchase_orders;
create policy purchase_orders_all on purchase_orders for all using (is_admin()) with check (is_admin());
drop policy if exists po_items_all on po_items;
create policy po_items_all on po_items for all using (is_admin()) with check (is_admin());
drop policy if exists po_payments_all on po_payments;
create policy po_payments_all on po_payments for all using (is_admin()) with check (is_admin());

-- =========================================================================
-- Atomic RPC functions
--
-- Multi-table writes (create an order + its line items + decrement stock,
-- record a return + adjust stock, etc.) go through these instead of
-- multiple round-trips from the client, so a half-finished write can never
-- leave stock/totals inconsistent. Each function body is already one
-- transaction (a single function call), and runs with the caller's RLS
-- privileges (SECURITY INVOKER, the default) so the same role rules above
-- still apply per statement.
-- =========================================================================

-- items: jsonb array of {product_id, name, price, qty}
create or replace function create_order(
  p_code text, p_customer_id uuid, p_subtotal numeric, p_promo_code text,
  p_discount numeric, p_total numeric, p_status text, p_note text,
  p_channel text, p_address text, p_items jsonb, p_initial_payment numeric
) returns uuid language plpgsql as $$
declare
  v_order_id uuid;
  v_item jsonb;
begin
  insert into orders (code, customer_id, subtotal, promo_code, discount, total, status, note, channel, address, created_by)
  values (p_code, p_customer_id, p_subtotal, p_promo_code, p_discount, p_total, p_status, p_note, p_channel, p_address, auth.uid())
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    insert into order_items (order_id, product_id, name, price, qty)
    values (v_order_id, (v_item->>'product_id')::uuid, v_item->>'name',
            (v_item->>'price')::numeric, (v_item->>'qty')::int);

    update products set quantity = quantity - (v_item->>'qty')::int
    where id = (v_item->>'product_id')::uuid;
  end loop;

  if p_initial_payment is not null and p_initial_payment > 0 then
    insert into order_payments (order_id, amount, note) values (v_order_id, p_initial_payment, 'Thanh toán khi tạo đơn');
  end if;

  return v_order_id;
end;
$$;

create or replace function add_order_payment(p_order_id uuid, p_amount numeric, p_note text)
returns uuid language sql as $$
  insert into order_payments (order_id, amount, note) values (p_order_id, p_amount, coalesce(p_note, ''))
  returning id;
$$;

-- items / exchange_items: jsonb array of {product_id, name, price, qty}
create or replace function process_order_return(
  p_order_id uuid, p_type text, p_items jsonb, p_exchange_items jsonb, p_note text
) returns uuid language plpgsql as $$
declare
  v_return_id uuid;
  v_return_amount numeric := 0;
  v_exchange_amount numeric := 0;
  v_net numeric;
  v_item jsonb;
begin
  select coalesce(sum((i->>'price')::numeric * (i->>'qty')::int), 0) into v_return_amount
  from jsonb_array_elements(p_items) i;
  select coalesce(sum((i->>'price')::numeric * (i->>'qty')::int), 0) into v_exchange_amount
  from jsonb_array_elements(p_exchange_items) i;

  -- exchange = customer keeps net extra cost; plain return = money back to customer
  v_net := case when p_type = 'Đổi hàng' then (v_exchange_amount - v_return_amount) else (-v_return_amount) end;

  insert into order_returns (order_id, type, return_amount, exchange_amount, net_adjustment, note, items, exchange_items)
  values (p_order_id, p_type, v_return_amount, v_exchange_amount, v_net, coalesce(p_note, ''), p_items, p_exchange_items)
  returning id into v_return_id;

  -- returned items go back into stock
  for v_item in select * from jsonb_array_elements(p_items) loop
    update products set quantity = quantity + (v_item->>'qty')::int where id = (v_item->>'product_id')::uuid;
  end loop;
  -- exchanged-out items leave stock
  for v_item in select * from jsonb_array_elements(p_exchange_items) loop
    update products set quantity = quantity - (v_item->>'qty')::int where id = (v_item->>'product_id')::uuid;
  end loop;

  update orders set total = greatest(0, total + v_net) where id = p_order_id;

  return v_return_id;
end;
$$;

-- items: jsonb array of {product_id, name, cost, qty}
create or replace function create_purchase_order(
  p_code text, p_supplier_id uuid, p_total numeric, p_status text, p_note text, p_items jsonb
) returns uuid language plpgsql as $$
declare
  v_po_id uuid;
  v_item jsonb;
begin
  insert into purchase_orders (code, supplier_id, total, status, note, created_by)
  values (p_code, p_supplier_id, p_total, p_status, p_note, auth.uid())
  returning id into v_po_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    insert into po_items (po_id, product_id, name, cost, qty)
    values (v_po_id, (v_item->>'product_id')::uuid, v_item->>'name',
            (v_item->>'cost')::numeric, (v_item->>'qty')::int);

    -- stock in + cost price refreshed to the latest purchase cost
    update products set quantity = quantity + (v_item->>'qty')::int, cost = (v_item->>'cost')::numeric
    where id = (v_item->>'product_id')::uuid;
  end loop;

  return v_po_id;
end;
$$;

create or replace function add_po_payment(p_po_id uuid, p_amount numeric, p_note text)
returns uuid language sql as $$
  insert into po_payments (po_id, amount, note) values (p_po_id, p_amount, coalesce(p_note, ''))
  returning id;
$$;

-- =========================================================================
-- Storage — product images (replaces the old inline-base64 `image` field;
-- see CLAUDE.md's note on why that had to change before production).
-- Run once; the Storage UI can also create this bucket.
-- =========================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product-images read" on storage.objects;
create policy "product-images read" on storage.objects for select
  using (bucket_id = 'product-images');
drop policy if exists "product-images write" on storage.objects;
create policy "product-images write" on storage.objects for insert
  with check (bucket_id = 'product-images' and is_staff());
drop policy if exists "product-images update" on storage.objects;
create policy "product-images update" on storage.objects for update
  using (bucket_id = 'product-images' and is_staff());
drop policy if exists "product-images delete" on storage.objects;
create policy "product-images delete" on storage.objects for delete
  using (bucket_id = 'product-images' and is_staff());

-- =========================================================================
-- First-run setup (do this manually, not via SQL):
-- 1. Run this whole file in the Supabase SQL editor.
-- 2. Authentication > Users > Add user, create the first admin's login
--    (email + password).
-- 3. Run:
--      insert into staff (id, name, role)
--      values ('<the auth user's UUID from step 2>', 'Chủ shop', 'admin');
--    After that, the admin can create further staff accounts from the
--    Staff page in the app itself (POST /api/staff), no more manual SQL.
-- =========================================================================
