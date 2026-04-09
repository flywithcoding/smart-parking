-- Optional columns for GarageCard UI (run in Supabase SQL editor if missing)
alter table public.garages add column if not exists image_url text;
alter table public.garages add column if not exists is_open boolean default true;
alter table public.garages add column if not exists open_time time without time zone;
alter table public.garages add column if not exists close_time time without time zone;

comment on column public.garages.image_url is 'Primary card image; falls back to images[0] in app if null';
comment on column public.garages.is_open is 'Show Open badge on card';
comment on column public.garages.open_time is 'Opening time for display (paired with close_time)';
comment on column public.garages.close_time is 'Closing time for display';
