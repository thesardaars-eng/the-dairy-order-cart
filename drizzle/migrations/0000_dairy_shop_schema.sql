create type public.app_role as enum ('admin', 'user');
create type public.order_status as enum ('pending', 'dispatched', 'delivered');
create type public.stock_status as enum ('in_stock', 'low_stock', 'out_of_stock');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users can see their own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_ur text not null,
  description_en text not null default '',
  description_ur text not null default '',
  unit_en text not null default '',
  unit_ur text not null default '',
  price integer not null check (price >= 0),
  image_url text not null default '',
  category text not null default 'dairy',
  stock_status public.stock_status not null default 'in_stock',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant update on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Anyone can view products" on public.products for select to anon, authenticated using (true);
create policy "Admins can update products" on public.products for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  address text not null,
  notes text not null default '',
  total_amount integer not null check (total_amount >= 0),
  status public.order_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index orders_created_at_idx on public.orders (created_at desc);
grant select, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Admins can view orders" on public.orders for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update orders" on public.orders for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity integer not null check (quantity > 0),
  price integer not null check (price >= 0)
);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "Admins can view order items" on public.order_items for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  message text not null,
  created_at timestamptz not null default now()
);
grant select on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "Admins can view contact messages" on public.contact_messages for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

insert into public.products (slug, name_en, name_ur, description_en, description_ur, unit_en, unit_ur, price, category, sort_order) values
  ('milk', 'Fresh Cow Milk', 'تازہ گائے کا دودھ', 'Pure, unadulterated cow milk, chilled within minutes of milking and bottled in glass.', 'خالص اور ملاوٹ سے پاک گائے کا دودھ، دوہنے کے چند منٹ بعد ٹھنڈا کر کے شیشے کی بوتل میں۔', '1 litre', '1 لیٹر', 280, 'milk', 1),
  ('yogurt', 'Artisanal Yogurt', 'دیسی دہی', 'Thick, slow-set yogurt cultured overnight in traditional clay pots.', 'گاڑھا دہی، مٹی کے برتن میں رات بھر روایتی طریقے سے جمایا گیا۔', '1 kg', '1 کلو', 320, 'yogurt', 2),
  ('butter', 'Pure Butter', 'خالص مکھن', 'Hand-churned golden butter from fresh cream, with nothing added.', 'تازہ بالائی سے ہاتھ سے بلویا ہوا سنہرا مکھن، بغیر کسی ملاوٹ کے۔', '250 g', '250 گرام', 650, 'butter', 3),
  ('ghee', 'Desi Ghee', 'دیسی گھی', 'Slow-simmered desi ghee with a deep, nutty aroma and rich golden colour.', 'دھیمی آنچ پر تیار کیا گیا دیسی گھی، خوشبودار اور سنہرا۔', '1 kg', '1 کلو', 2800, 'ghee', 4),
  ('paneer', 'Fresh Cheese', 'تازہ پنیر', 'Soft, milky paneer pressed fresh every morning.', 'نرم اور ملائم پنیر، ہر صبح تازہ تیار کیا جاتا ہے۔', '500 g', '500 گرام', 750, 'cheese', 5),
  ('cream', 'Cream', 'بالائی', 'Thick, velvety cream skimmed from the day''s freshest milk.', 'دن کے تازہ ترین دودھ سے اتاری گئی گاڑھی اور ملائم بالائی۔', '250 g', '250 گرام', 450, 'cream', 6);