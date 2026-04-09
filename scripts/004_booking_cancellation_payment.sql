-- Booking lifecycle: confirmed | cancelled | completed | expired
-- Booking payment: pending | paid
-- Run in Supabase SQL editor after reviewing.

alter table public.bookings add column if not exists expires_at timestamptz;
alter table public.bookings add column if not exists cancelled_at timestamptz;

alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings drop constraint if exists bookings_payment_status_check;

-- Normalize legacy status values
update public.bookings
set status = 'confirmed'
where status in ('pending', 'active');

update public.bookings
set payment_status = 'paid'
where payment_status = 'completed';

update public.bookings
set payment_status = 'pending'
where payment_status = 'failed';

-- Payment deadline for existing rows
update public.bookings
set expires_at = coalesce(expires_at, created_at + interval '30 minutes')
where expires_at is null
  and status = 'confirmed';

alter table public.bookings
  add constraint bookings_status_check
  check (status in ('confirmed', 'cancelled', 'completed', 'expired'));

alter table public.bookings
  add constraint bookings_payment_status_check
  check (payment_status in ('pending', 'paid'));

comment on column public.bookings.expires_at is 'Unpaid confirmed bookings expire after this time';
comment on column public.bookings.cancelled_at is 'Set when the customer cancels';

-- Reserve one space when a confirmed booking is created
create or replace function public.bookings_reserve_space_on_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'confirmed' then
    update public.garages
    set available_spaces = greatest(available_spaces - 1, 0)
    where id = new.garage_id;
  end if;
  return new;
end;
$$;

drop trigger if exists tr_bookings_reserve_space on public.bookings;
create trigger tr_bookings_reserve_space
  after insert on public.bookings
  for each row
  execute function public.bookings_reserve_space_on_insert();

-- Release space when moving confirmed → cancelled or expired
create or replace function public.bookings_release_space_on_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'update'
     and old.status = 'confirmed'
     and new.status in ('cancelled', 'expired') then
    update public.garages g
    set available_spaces = least(g.available_spaces + 1, g.total_spaces)
    where g.id = new.garage_id;
  end if;
  return new;
end;
$$;

drop trigger if exists tr_bookings_release_space on public.bookings;
create trigger tr_bookings_release_space
  after update of status on public.bookings
  for each row
  execute function public.bookings_release_space_on_status();
