-- ==========================================================================
-- طلبات حقيقية للتلات شاشات: التدريب، الدعم، التبادل
-- كل طلب بيتكتب في القاعدة بحالة «في الانتظار»، والأدمن هو اللي بيقرر.
-- ==========================================================================

-- 1) طلبات التدريب: برنامج + موظف + تاريخ + حالة
create table if not exists public.training_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  worker_ref text not null,
  worker_name text,
  worker_phone text,
  program_id text not null,
  program_title text,
  status text not null default 'pending' check (status in ('pending','accepted','declined','done')),
  decided_at timestamptz,
  admin_note text
);
create index if not exists training_requests_ref_idx on public.training_requests (worker_ref);
create index if not exists training_requests_status_idx on public.training_requests (status);
create unique index if not exists training_requests_once_idx on public.training_requests (worker_ref, program_id);

-- 2) تذاكر الدعم: موظف + موضوع + رسالة + تاريخ + حالة + رد
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  worker_ref text,
  worker_name text,
  worker_phone text,
  category text,
  subject text not null,
  body text not null,
  status text not null default 'open' check (status in ('open','answered','closed')),
  reply text,
  replied_at timestamptz,
  closed_at timestamptz
);
create index if not exists support_tickets_ref_idx on public.support_tickets (worker_ref);
create index if not exists support_tickets_status_idx on public.support_tickets (status);

-- 3) عروض التبادل: مين بيعرض إيه، فين، إمتى، وحالتها
create table if not exists public.exchange_offers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  facility_ref text,
  facility_name text,
  role_id text,
  role_text text,
  surplus integer,
  zone_id text,
  period text,
  note text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  decided_at timestamptz,
  admin_note text
);
create index if not exists exchange_offers_status_idx on public.exchange_offers (status);
create index if not exists exchange_offers_ref_idx on public.exchange_offers (facility_ref);

-- 4) الحماية: الزائر بيدخل «في الانتظار» بس، القراءة الكاملة للأدمن،
--    وصاحب الطلب بيقرا اللي بتاعه من الدوال تحت.
alter table public.training_requests enable row level security;
alter table public.support_tickets enable row level security;
alter table public.exchange_offers enable row level security;

drop policy if exists training_requests_admin_all on public.training_requests;
create policy training_requests_admin_all on public.training_requests for all to authenticated using (true) with check (true);
drop policy if exists support_tickets_admin_all on public.support_tickets;
create policy support_tickets_admin_all on public.support_tickets for all to authenticated using (true) with check (true);
drop policy if exists exchange_offers_admin_all on public.exchange_offers;
create policy exchange_offers_admin_all on public.exchange_offers for all to authenticated using (true) with check (true);

grant select, insert, update, delete on public.training_requests to authenticated;
grant select, insert, update, delete on public.support_tickets to authenticated;
grant select, insert, update, delete on public.exchange_offers to authenticated;

-- 5) الإدخال من الشاشات: دالة واحدة لكل نوع، بترجع الصف اللي اتكتب
create or replace function public.submit_training_request(
  p_ref text, p_name text, p_phone text, p_program text, p_title text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare row_out public.training_requests;
begin
  if coalesce(trim(p_ref), '') = '' or coalesce(trim(p_program), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'missing');
  end if;
  select * into row_out from public.training_requests
    where worker_ref = p_ref and program_id = p_program limit 1;
  if found then
    return jsonb_build_object('ok', true, 'duplicate', true, 'row', to_jsonb(row_out));
  end if;
  insert into public.training_requests (worker_ref, worker_name, worker_phone, program_id, program_title)
    values (trim(p_ref), left(coalesce(p_name,''),120), left(coalesce(p_phone,''),20), trim(p_program), left(coalesce(p_title,''),160))
    returning * into row_out;
  return jsonb_build_object('ok', true, 'row', to_jsonb(row_out));
end $$;

create or replace function public.my_training_requests(p_ref text) returns setof public.training_requests
language sql security definer set search_path = public as $$
  select * from public.training_requests where worker_ref = p_ref order by created_at desc;
$$;

create or replace function public.submit_support_ticket(
  p_ref text, p_name text, p_phone text, p_category text, p_subject text, p_body text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare row_out public.support_tickets;
begin
  if coalesce(trim(p_subject), '') = '' or coalesce(trim(p_body), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'missing');
  end if;
  insert into public.support_tickets (worker_ref, worker_name, worker_phone, category, subject, body)
    values (nullif(trim(coalesce(p_ref,'')),''), left(coalesce(p_name,''),120), left(coalesce(p_phone,''),20),
            left(coalesce(p_category,''),40), left(trim(p_subject),160), left(p_body, 4000))
    returning * into row_out;
  return jsonb_build_object('ok', true, 'row', to_jsonb(row_out));
end $$;

create or replace function public.my_support_tickets(p_ref text) returns setof public.support_tickets
language sql security definer set search_path = public as $$
  select * from public.support_tickets
   where (p_ref <> '' and worker_ref = p_ref)
      or (p_ref = '' and false)
   order by created_at desc;
$$;

create or replace function public.submit_exchange_offer(
  p_ref text, p_name text, p_role_id text, p_role_text text, p_surplus integer,
  p_zone text, p_period text, p_note text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare row_out public.exchange_offers;
begin
  if coalesce(trim(p_role_id), '') = '' or coalesce(p_surplus, 0) < 1 or coalesce(trim(p_zone), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'missing');
  end if;
  insert into public.exchange_offers (facility_ref, facility_name, role_id, role_text, surplus, zone_id, period, note)
    values (nullif(trim(coalesce(p_ref,'')),''), left(coalesce(p_name,''),160), trim(p_role_id), left(coalesce(p_role_text,''),120),
            p_surplus, trim(p_zone), left(coalesce(p_period,''),80), left(coalesce(p_note,''),1000))
    returning * into row_out;
  return jsonb_build_object('ok', true, 'row', to_jsonb(row_out));
end $$;

create or replace function public.my_exchange_offers(p_ref text) returns setof public.exchange_offers
language sql security definer set search_path = public as $$
  select * from public.exchange_offers where facility_ref = p_ref order by created_at desc;
$$;

-- العروض اللي وافق عليها الأدمن بس هي اللي تبان في قايمة التبادل
create or replace function public.public_exchange_offers() returns setof public.exchange_offers
language sql security definer set search_path = public as $$
  select * from public.exchange_offers where status = 'approved' order by decided_at desc nulls last, created_at desc;
$$;

grant execute on function public.submit_training_request(text,text,text,text,text) to anon, authenticated;
grant execute on function public.my_training_requests(text) to anon, authenticated;
grant execute on function public.submit_support_ticket(text,text,text,text,text,text) to anon, authenticated;
grant execute on function public.my_support_tickets(text) to anon, authenticated;
grant execute on function public.submit_exchange_offer(text,text,text,text,integer,text,text,text) to anon, authenticated;
grant execute on function public.my_exchange_offers(text) to anon, authenticated;
grant execute on function public.public_exchange_offers() to anon, authenticated;
