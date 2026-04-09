-- Create profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null check (role in ('customer', 'garage_owner')),
  first_name text,
  last_name text,
  phone text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create garages table
create table if not exists public.garages (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  address text not null,
  city text not null,
  latitude decimal(10, 8) not null,
  longitude decimal(11, 8) not null,
  total_spaces integer not null,
  available_spaces integer not null,
  hourly_rate decimal(10, 2) not null,
  daily_rate decimal(10, 2),
  monthly_rate decimal(10, 2),
  amenities text[] default '{}',
  images text[] default '{}',
  average_rating decimal(3, 2) default 0,
  total_reviews integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create parking spaces table
create table if not exists public.parking_spaces (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  space_number text not null,
  is_available boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create bookings table
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  garage_id uuid not null references public.garages(id) on delete cascade,
  space_id uuid references public.parking_spaces(id) on delete set null,
  check_in timestamp with time zone not null,
  check_out timestamp with time zone not null,
  status text not null check (status in ('pending', 'active', 'completed', 'cancelled')) default 'pending',
  total_cost decimal(10, 2) not null,
  payment_status text not null check (payment_status in ('pending', 'completed', 'failed')) default 'pending',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create payments table
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  amount decimal(10, 2) not null,
  status text not null check (status in ('pending', 'completed', 'failed')) default 'pending',
  payment_method text,
  transaction_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create reviews table
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references public.garages(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.garages enable row level security;
alter table public.parking_spaces enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;

-- RLS Policies for profiles
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- RLS Policies for garages (public read, owner write)
create policy "garages_select_all" on public.garages for select using (true);
create policy "garages_insert_owner" on public.garages for insert with check (auth.uid() = owner_id);
create policy "garages_update_owner" on public.garages for update using (auth.uid() = owner_id);
create policy "garages_delete_owner" on public.garages for delete using (auth.uid() = owner_id);

-- RLS Policies for parking spaces (public read, owner write)
create policy "parking_spaces_select_all" on public.parking_spaces for select using (true);
create policy "parking_spaces_insert_owner" on public.parking_spaces for insert with check (
  exists (select 1 from public.garages where garages.id = garage_id and garages.owner_id = auth.uid())
);
create policy "parking_spaces_update_owner" on public.parking_spaces for update using (
  exists (select 1 from public.garages where garages.id = garage_id and garages.owner_id = auth.uid())
);
create policy "parking_spaces_delete_owner" on public.parking_spaces for delete using (
  exists (select 1 from public.garages where garages.id = garage_id and garages.owner_id = auth.uid())
);

-- RLS Policies for bookings (customers see own, owners see their garage's)
create policy "bookings_select_own" on public.bookings for select using (auth.uid() = customer_id);
create policy "bookings_select_owner_garages" on public.bookings for select using (
  exists (select 1 from public.garages where garages.id = garage_id and garages.owner_id = auth.uid())
);
create policy "bookings_insert_customer" on public.bookings for insert with check (auth.uid() = customer_id);
create policy "bookings_update_own" on public.bookings for update using (auth.uid() = customer_id);
create policy "bookings_update_owner" on public.bookings for update using (
  exists (select 1 from public.garages where garages.id = garage_id and garages.owner_id = auth.uid())
);

-- RLS Policies for payments
create policy "payments_select_own" on public.payments for select using (auth.uid() = customer_id);
create policy "payments_insert_own" on public.payments for insert with check (auth.uid() = customer_id);

-- RLS Policies for reviews (public read, customer write own)
create policy "reviews_select_all" on public.reviews for select using (true);
create policy "reviews_insert_customer" on public.reviews for insert with check (auth.uid() = customer_id);
create policy "reviews_update_own" on public.reviews for update using (auth.uid() = customer_id);
create policy "reviews_delete_own" on public.reviews for delete using (auth.uid() = customer_id);

-- Create indexes for better performance
create index if not exists garages_owner_id_idx on public.garages(owner_id);
create index if not exists garages_city_idx on public.garages(city);
create index if not exists parking_spaces_garage_id_idx on public.parking_spaces(garage_id);
create index if not exists bookings_customer_id_idx on public.bookings(customer_id);
create index if not exists bookings_garage_id_idx on public.bookings(garage_id);
create index if not exists bookings_status_idx on public.bookings(status);
create index if not exists payments_customer_id_idx on public.payments(customer_id);
create index if not exists reviews_garage_id_idx on public.reviews(garage_id);
create index if not exists reviews_customer_id_idx on public.reviews(customer_id);
