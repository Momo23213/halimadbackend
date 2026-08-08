create extension if not exists "pgcrypto";

create type app_role as enum ('admin','restaurant','ambassadeur','livreur','client');
create type approval_status as enum ('en_attente','approuve','suspendu');
create type payment_method as enum ('cash','orange_money');
create type order_status as enum ('en_attente','preparation','en_livraison','livree','annulee');

create function update_updated_at_column()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text not null,
  whatsapp text,
  city text not null default 'Labé',
  role app_role not null default 'client',
  status approval_status not null default 'approuve',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table settings (
  id boolean primary key default true check (id),
  whatsapp_principal text not null default '224620000000',
  whatsapp_secours text default '',
  message_auto text not null default 'Bonjour HaliMad, je souhaite commander : {plat} x{qty}. Total : {total}. Adresse : {adresse}. Client : {client} ({phone}). Code: {code}',
  frais_livraison_gnf integer not null default 10000,
  commission_halimad_pct numeric(5,2) not null default 10,
  commission_ambassadeur_pct numeric(5,2) not null default 5,
  om_number text not null default '620000000',
  support_whatsapp text not null default '224620000000',
  zones_livraison jsonb not null default '[]'::jsonb,
  whatsapp_mode smallint not null default 1 check (whatsapp_mode between 1 and 4),
  whatsapp_agents jsonb not null default '[]'::jsonb,
  delivery_fee_gnf integer not null default 0,
  free_delivery_threshold_gnf integer,
  updated_at timestamptz not null default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  parent_id uuid references categories(id) on delete set null,
  sort_order integer not null default 0,
  active boolean not null default false,
  icon text,
  created_at timestamptz not null default now()
);

create table merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references users(id) on delete set null,
  category_id uuid not null references categories(id),
  name text not null,
  description text not null default '',
  phone text not null default '',
  city text not null default 'Labé',
  address text not null default '',
  cover_url text not null default '',
  hours text not null default '',
  status approval_status not null default 'en_attente',
  commission_pct numeric(5,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table items (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants(id) on delete cascade,
  category_id uuid not null references categories(id),
  name text not null,
  description text not null default '',
  price_gnf integer not null check (price_gnf >= 0),
  image_url text not null default '',
  available boolean not null default true,
  attributes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  merchant_id uuid not null references merchants(id),
  item_id uuid not null references items(id),
  buyer_id uuid references users(id) on delete set null,
  buyer_email text,
  buyer_name text not null,
  buyer_phone text not null,
  address text not null,
  city text not null default 'Labé',
  notes text,
  payment_method payment_method not null default 'cash',
  ambassador_id uuid references users(id) on delete set null,
  driver_id uuid references users(id) on delete set null,
  driver_email text,
  ambassador_email text,
  status order_status not null default 'en_attente',
  total_gnf integer not null default 0,
  fee_livreur_gnf integer not null default 0,
  commission_halimad_pct numeric(5,2) not null default 10,
  commission_ambassadeur_pct numeric(5,2) not null default 5,
  restaurant_name text not null,
  item_name text not null,
  image_url text not null default '',
  qty integer not null default 1,
  unit_price_gnf integer not null default 0,
  history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger update_users_updated_at before update on users for each row execute function update_updated_at_column();
create trigger update_settings_updated_at before update on settings for each row execute function update_updated_at_column();
create trigger update_merchants_updated_at before update on merchants for each row execute function update_updated_at_column();
create trigger update_items_updated_at before update on items for each row execute function update_updated_at_column();
create trigger update_orders_updated_at before update on orders for each row execute function update_updated_at_column();

insert into settings (id) values (true) on conflict (id) do nothing;

insert into categories (slug, name, sort_order, active, icon) values
  ('restaurants','Restaurants',1,true,'utensils'),
  ('electronique','Électronique',2,false,'smartphone'),
  ('mode','Mode & Vêtements',3,false,'shirt'),
  ('cosmetique','Cosmétique',4,false,'sparkles'),
  ('pharmacie','Pharmacie',5,false,'pill'),
  ('services','Services',6,false,'briefcase') on conflict (slug) do nothing;

insert into merchants (id, owner_id, category_id, name, description, phone, city, address, cover_url, hours, status, commission_pct)
values
  ('11111111-1111-1111-1111-111111111111', null, (select id from categories where slug = 'restaurants' limit 1), 'Chez Diallo', 'Cuisine guinéenne traditionnelle au cœur de Labé.', '224620000011', 'Labé', 'Quartier Tata, Labé', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800', '10h - 22h', 'approuve', 10),
  ('22222222-2222-2222-2222-222222222222', null, (select id from categories where slug = 'restaurants' limit 1), 'Le Foutah Grill', 'Spécialités grillades et plats foulah.', '224620000022', 'Labé', 'Avenue de la République, Labé', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800', '11h - 23h', 'approuve', 10)
on conflict (id) do nothing;

insert into items (id, merchant_id, category_id, name, description, price_gnf, image_url, available)
values
  ('33333333-3333-3333-3333-333333333331', '11111111-1111-1111-1111-111111111111', (select id from categories where slug = 'restaurants' limit 1), 'Riz gras au poulet', 'Plat complet : riz, poulet braisé, légumes.', 35000, 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600', true),
  ('33333333-3333-3333-3333-333333333332', '11111111-1111-1111-1111-111111111111', (select id from categories where slug = 'restaurants' limit 1), 'Sauce arachide + riz', 'Sauce arachide maison, viande de boeuf.', 30000, 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=600', true),
  ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', (select id from categories where slug = 'restaurants' limit 1), 'Poulet braisé entier', 'Poulet entier braisé + attiéké + piment.', 80000, 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=600', true),
  ('33333333-3333-3333-3333-333333333334', '22222222-2222-2222-2222-222222222222', (select id from categories where slug = 'restaurants' limit 1), 'Brochettes de boeuf', '5 brochettes + frites + salade.', 45000, 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600', true)
on conflict (id) do nothing;

-- =======================================================
-- MIGRATION BOUTIQUE / AFFILIATION
-- A executer manuellement sur la base de donnees existante
-- =======================================================
-- ALTER TABLE items ADD COLUMN price_wholesale_gnf INTEGER;
-- ALTER TABLE settings ADD COLUMN marge_halimad_pct NUMERIC(5,2) NOT NULL DEFAULT 20;
-- ALTER TABLE users ADD COLUMN ref_code TEXT UNIQUE;
-- =======================================================
