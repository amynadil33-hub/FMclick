-- FM CLICK website + Rewards schema.
-- Balances only change inside the security definer functions below, which lock
-- the member row, enforce the rules and append a ledger row in one transaction.
--
-- After your first sign-up, make yourself admin once (SQL editor / MCP):
--   update public.profiles set role = 'admin' where email = 'you@example.com';

begin;

create extension if not exists pgcrypto;

-- ───────────────────────── Profiles & roles ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'staff', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.app_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.role from public.profiles p where p.id = auth.uid()), 'anon')
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, lower(new.email), left(new.raw_user_meta_data ->> 'full_name', 80))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Loyalty ─────────────────────────
create sequence public.member_code_seq start 1001;

create table public.members (
  id uuid primary key default gen_random_uuid(),
  member_code text not null unique default ('FMC-' || nextval('public.member_code_seq')),
  user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null check (char_length(full_name) between 2 and 80),
  phone text not null unique check (phone ~ '^[0-9]{7}$'),
  email text check (email is null or char_length(email) <= 254),
  birthday date,
  lifetime_points numeric(14, 2) not null default 0 check (lifetime_points >= 0),
  available_points numeric(14, 2) not null default 0 check (available_points >= 0),
  enrolled_channel text not null default 'online' check (enrolled_channel in ('online', 'store')),
  enrolled_by uuid references auth.users(id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete restrict,
  kind text not null check (kind in ('sale', 'reversal')),
  receipt_no text,
  sale_total numeric(14, 2) not null default 0,
  credit_used numeric(14, 2) not null default 0,
  cash_due numeric(14, 2) not null default 0,
  points_earned numeric(14, 2) not null default 0,
  tier_at_sale text not null,
  available_after numeric(14, 2) not null,
  lifetime_after numeric(14, 2) not null,
  reverses_id uuid unique references public.loyalty_transactions(id) on delete restrict,
  reason text,
  staff_id uuid references auth.users(id) on delete set null,
  staff_name text,
  created_at timestamptz not null default now(),
  constraint loyalty_tx_shape check (
    (kind = 'sale' and receipt_no is not null and reverses_id is null)
    or (kind = 'reversal' and reverses_id is not null and reason is not null)
  )
);

create unique index loyalty_tx_receipt_unique
  on public.loyalty_transactions (upper(receipt_no)) where kind = 'sale';
create index loyalty_tx_member_idx on public.loyalty_transactions (member_id, created_at desc);
create index loyalty_tx_created_idx on public.loyalty_transactions (created_at desc);

create table public.benefit_claims (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  benefit text not null check (benefit in ('sample_cat1', 'sample_cat2', 'sample_cat3', 'preorder', 'birthday_gift')),
  period text not null,
  note text check (note is null or char_length(note) <= 200),
  staff_id uuid references auth.users(id) on delete set null,
  staff_name text,
  created_at timestamptz not null default now(),
  unique (member_id, benefit, period)
);

create table public.link_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  success boolean not null,
  created_at timestamptz not null default now()
);
create index link_attempts_user_idx on public.link_attempts (user_id, created_at desc);

-- ───────────────────────── Website content ─────────────────────────
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 2 and 80),
  summary text not null check (char_length(summary) between 2 and 600),
  sort_order int not null default 0
);

create table public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 80),
  caption text check (caption is null or char_length(caption) <= 240),
  alt text not null check (char_length(alt) between 2 and 200),
  category text not null check (category in ('store', 'collection', 'samples')),
  image_url text not null,
  storage_path text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Row Level Security ─────────────────────────
alter table public.profiles enable row level security;
alter table public.members enable row level security;
alter table public.loyalty_transactions enable row level security;
alter table public.benefit_claims enable row level security;
alter table public.link_attempts enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.gallery_images enable row level security;

revoke all on public.profiles, public.members, public.loyalty_transactions,
  public.benefit_claims, public.link_attempts from anon, authenticated;
revoke all on public.site_settings, public.services, public.gallery_images from anon, authenticated;

grant select on public.profiles, public.members, public.loyalty_transactions,
  public.benefit_claims to authenticated;
grant select on public.site_settings, public.services, public.gallery_images to anon, authenticated;
grant insert, update, delete on public.site_settings, public.services, public.gallery_images to authenticated;

create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.app_role() = 'admin');

create policy members_read on public.members for select to authenticated
  using (user_id = auth.uid() or public.app_role() in ('staff', 'admin'));

create policy tx_read on public.loyalty_transactions for select to authenticated
  using (
    public.app_role() in ('staff', 'admin')
    or exists (select 1 from public.members m where m.id = member_id and m.user_id = auth.uid())
  );

create policy claims_read on public.benefit_claims for select to authenticated
  using (
    public.app_role() in ('staff', 'admin')
    or exists (select 1 from public.members m where m.id = member_id and m.user_id = auth.uid())
  );

create policy settings_public_read on public.site_settings for select to anon, authenticated using (true);
create policy settings_admin_write on public.site_settings for all to authenticated
  using (public.app_role() = 'admin') with check (public.app_role() = 'admin');

create policy services_public_read on public.services for select to anon, authenticated using (true);
create policy services_admin_write on public.services for all to authenticated
  using (public.app_role() = 'admin') with check (public.app_role() = 'admin');

create policy gallery_public_read on public.gallery_images for select to anon, authenticated using (true);
create policy gallery_admin_write on public.gallery_images for all to authenticated
  using (public.app_role() = 'admin') with check (public.app_role() = 'admin');

-- ───────────────────────── Rule helpers ─────────────────────────
create or replace function public.tier_for(p_lifetime numeric)
returns text language sql immutable set search_path = '' as $$
  select case
    when p_lifetime >= 1000 then 'cat3'
    when p_lifetime >= 500 then 'cat2'
    when p_lifetime >= 250 then 'cat1'
    else 'member'
  end
$$;

create or replace function public.tier_rate(p_tier text)
returns numeric language sql immutable set search_path = '' as $$
  select case p_tier when 'cat3' then 2 when 'cat2' then 1.5 else 1 end::numeric
$$;

create or replace function public.tier_min(p_tier text)
returns numeric language sql immutable set search_path = '' as $$
  select case p_tier when 'cat3' then 1000 when 'cat2' then 500 when 'cat1' then 250 else 0 end::numeric
$$;

create or replace function public.require_role(p_roles text[])
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not (public.app_role() = any (p_roles)) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
end;
$$;

create or replace function public.actor_name()
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(p.full_name, p.email, 'Staff') from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.clean_phone(p_phone text)
returns text language plpgsql immutable set search_path = '' as $$
declare v text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
begin
  if length(v) = 10 and left(v, 3) = '960' then v := substr(v, 4); end if;
  if v !~ '^[0-9]{7}$' then raise exception 'invalid_phone'; end if;
  return v;
end;
$$;

-- ───────────────────────── Membership RPCs ─────────────────────────
create or replace function public.enrol_member(
  p_full_name text, p_phone text, p_email text default null, p_birthday date default null
) returns public.members
language plpgsql security definer set search_path = '' as $$
declare m public.members;
begin
  perform public.require_role(array['staff', 'admin']);
  insert into public.members (full_name, phone, email, birthday, enrolled_channel, enrolled_by)
  values (btrim(p_full_name), public.clean_phone(p_phone), nullif(lower(btrim(p_email)), ''), p_birthday, 'store', auth.uid())
  returning * into m;
  return m;
exception when unique_violation then
  raise exception 'phone_exists';
end;
$$;

create or replace function public.register_self(
  p_full_name text, p_phone text, p_birthday date default null
) returns public.members
language plpgsql security definer set search_path = '' as $$
declare m public.members;
begin
  if auth.uid() is null then raise exception 'not_authorized' using errcode = '42501'; end if;
  select * into m from public.members where user_id = auth.uid();
  if found then return m; end if;
  insert into public.members (full_name, phone, email, birthday, user_id, enrolled_channel)
  values (
    btrim(p_full_name), public.clean_phone(p_phone),
    (select lower(u.email) from auth.users u where u.id = auth.uid()),
    p_birthday, auth.uid(), 'online'
  )
  returning * into m;
  return m;
exception when unique_violation then
  raise exception 'phone_exists';
end;
$$;

-- Returns 'linked' | 'invalid' | 'too_many_attempts' | 'already_linked'.
-- It never raises on a mismatch so the failed attempt is recorded.
create or replace function public.link_membership(p_member_code text, p_phone text)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_phone text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
begin
  if auth.uid() is null then raise exception 'not_authorized' using errcode = '42501'; end if;
  if exists (select 1 from public.members where user_id = auth.uid()) then return 'already_linked'; end if;
  if (select count(*) from public.link_attempts
      where user_id = auth.uid() and not success and created_at > now() - interval '1 hour') >= 5 then
    return 'too_many_attempts';
  end if;
  if length(v_phone) = 10 and left(v_phone, 3) = '960' then v_phone := substr(v_phone, 4); end if;

  select id into v_id from public.members
  where member_code = upper(btrim(p_member_code)) and phone = v_phone and user_id is null
  for update;

  insert into public.link_attempts (user_id, success) values (auth.uid(), v_id is not null);
  if v_id is null then return 'invalid'; end if;

  update public.members set user_id = auth.uid() where id = v_id;
  return 'linked';
end;
$$;

-- ───────────────────────── Sales & redemption ─────────────────────────
create or replace function public.post_sale(
  p_member_id uuid, p_receipt_no text, p_sale_total numeric, p_credit numeric
) returns public.loyalty_transactions
language plpgsql security definer set search_path = '' as $$
declare
  m public.members;
  v_receipt text := upper(btrim(p_receipt_no));
  v_tier text;
  v_cash numeric;
  v_earned numeric;
  v_tx public.loyalty_transactions;
begin
  perform public.require_role(array['staff', 'admin']);
  if v_receipt is null or v_receipt !~ '^[A-Z0-9][A-Z0-9/_-]{0,39}$' then raise exception 'invalid_receipt'; end if;
  if p_sale_total is null or p_sale_total <= 0 or p_sale_total > 1000000 or p_sale_total <> round(p_sale_total, 2) then
    raise exception 'invalid_total';
  end if;
  if p_credit is null or p_credit < 0 or p_credit <> round(p_credit, 2) then raise exception 'invalid_credit'; end if;

  select * into m from public.members where id = p_member_id for update;
  if not found then raise exception 'member_not_found'; end if;

  if p_credit > 0 and m.available_points <= 1000 then raise exception 'redemption_locked'; end if;
  if p_credit > least(p_sale_total, greatest(m.available_points - 1000, 0)) then raise exception 'credit_exceeds_limit'; end if;

  -- Tier held at the start of the sale; earnings are on the amount paid after credit.
  v_tier := public.tier_for(m.lifetime_points);
  v_cash := p_sale_total - p_credit;
  v_earned := floor(v_cash * public.tier_rate(v_tier)) / 100;

  update public.members
  set available_points = available_points - p_credit + v_earned,
      lifetime_points = lifetime_points + v_earned
  where id = m.id
  returning * into m;

  insert into public.loyalty_transactions (
    member_id, kind, receipt_no, sale_total, credit_used, cash_due, points_earned,
    tier_at_sale, available_after, lifetime_after, staff_id, staff_name
  ) values (
    m.id, 'sale', v_receipt, p_sale_total, p_credit, v_cash, v_earned,
    v_tier, m.available_points, m.lifetime_points, auth.uid(), public.actor_name()
  ) returning * into v_tx;

  return v_tx;
exception when unique_violation then
  raise exception 'duplicate_receipt';
end;
$$;

create or replace function public.reverse_transaction(p_tx_id uuid, p_reason text)
returns public.loyalty_transactions
language plpgsql security definer set search_path = '' as $$
declare
  t public.loyalty_transactions;
  m public.members;
  v_reason text := btrim(p_reason);
  v_tx public.loyalty_transactions;
begin
  perform public.require_role(array['admin']);
  if v_reason is null or char_length(v_reason) not between 5 and 300 then raise exception 'invalid_reason'; end if;

  select * into t from public.loyalty_transactions where id = p_tx_id and kind = 'sale';
  if not found then raise exception 'tx_not_found'; end if;

  select * into m from public.members where id = t.member_id for update;
  if exists (select 1 from public.loyalty_transactions where reverses_id = t.id) then
    raise exception 'already_reversed';
  end if;
  if m.available_points - t.points_earned + t.credit_used < 0 then raise exception 'points_already_spent'; end if;

  update public.members
  set available_points = available_points - t.points_earned + t.credit_used,
      lifetime_points = greatest(lifetime_points - t.points_earned, 0)
  where id = m.id
  returning * into m;

  insert into public.loyalty_transactions (
    member_id, kind, receipt_no, sale_total, credit_used, cash_due, points_earned,
    tier_at_sale, available_after, lifetime_after, reverses_id, reason, staff_id, staff_name
  ) values (
    m.id, 'reversal', t.receipt_no, -t.sale_total, -t.credit_used, -t.cash_due, -t.points_earned,
    public.tier_for(m.lifetime_points), m.available_points, m.lifetime_points, t.id, v_reason,
    auth.uid(), public.actor_name()
  ) returning * into v_tx;

  return v_tx;
exception when unique_violation then
  raise exception 'already_reversed';
end;
$$;

-- ───────────────────────── Benefits ─────────────────────────
create or replace function public.claim_benefit(p_member_id uuid, p_benefit text, p_note text default null)
returns public.benefit_claims
language plpgsql security definer set search_path = '' as $$
declare
  m public.members;
  v_required text;
  v_period text;
  v_local timestamp := now() at time zone 'Indian/Maldives';
  c public.benefit_claims;
begin
  perform public.require_role(array['staff', 'admin']);
  v_required := case p_benefit
    when 'sample_cat1' then 'cat1'
    when 'sample_cat2' then 'cat2'
    when 'sample_cat3' then 'cat3'
    when 'preorder' then 'cat3'
    when 'birthday_gift' then 'cat3'
  end;
  if v_required is null then raise exception 'unknown_benefit'; end if;

  select * into m from public.members where id = p_member_id for update;
  if not found then raise exception 'member_not_found'; end if;
  if m.lifetime_points < public.tier_min(v_required) then raise exception 'benefit_locked'; end if;

  v_period := case p_benefit
    when 'preorder' then to_char(v_local, 'YYYY-MM')
    when 'birthday_gift' then to_char(v_local, 'YYYY')
    else 'once'
  end;

  insert into public.benefit_claims (member_id, benefit, period, note, staff_id, staff_name)
  values (m.id, p_benefit, v_period, nullif(left(btrim(p_note), 200), ''), auth.uid(), public.actor_name())
  returning * into c;
  return c;
exception when unique_violation then
  raise exception 'already_claimed';
end;
$$;

-- ───────────────────────── Admin ─────────────────────────
create or replace function public.loyalty_stats()
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role(array['staff', 'admin']);
  return jsonb_build_object(
    'members', (select count(*) from public.members),
    'points_issued', (select coalesce(sum(points_earned), 0) from public.loyalty_transactions),
    'points_redeemed', (select coalesce(sum(credit_used), 0) from public.loyalty_transactions),
    'outstanding', (select coalesce(sum(available_points), 0) from public.members),
    'claims', (select coalesce(jsonb_object_agg(benefit, n), '{}'::jsonb)
               from (select benefit, count(*) n from public.benefit_claims group by benefit) s)
  );
end;
$$;

create or replace function public.set_user_role(p_email text, p_role text)
returns int
language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  perform public.require_role(array['admin']);
  if p_role not in ('customer', 'staff', 'admin') then raise exception 'invalid_role'; end if;
  if lower(btrim(p_email)) = (select p.email from public.profiles p where p.id = auth.uid()) then
    raise exception 'cannot_change_own_role';
  end if;
  update public.profiles set role = p_role where email = lower(btrim(p_email));
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on all functions in schema public from public, anon;
grant execute on function
  public.app_role(),
  public.enrol_member(text, text, text, date),
  public.register_self(text, text, date),
  public.link_membership(text, text),
  public.post_sale(uuid, text, numeric, numeric),
  public.reverse_transaction(uuid, text),
  public.claim_benefit(uuid, text, text),
  public.loyalty_stats(),
  public.set_user_role(text, text)
to authenticated;

-- ───────────────────────── Storage ─────────────────────────
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do nothing;

create policy gallery_objects_read on storage.objects for select
  using (bucket_id = 'gallery');
create policy gallery_objects_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'gallery' and public.app_role() = 'admin');
create policy gallery_objects_update on storage.objects for update to authenticated
  using (bucket_id = 'gallery' and public.app_role() = 'admin');
create policy gallery_objects_delete on storage.objects for delete to authenticated
  using (bucket_id = 'gallery' and public.app_role() = 'admin');

commit;
