-- 0) وصلات حقيقية على جدول التعيينات: الوظيفة والطلب والتسجيل اللي ورا كل واحد
alter table public.placements add column if not exists job_id uuid references public.jobs(id) on delete set null;
alter table public.placements add column if not exists application_id uuid;
alter table public.placements add column if not exists worker_reg_id bigint references public.registrations(id) on delete set null;
alter table public.placements add column if not exists facility_reg_id bigint references public.registrations(id) on delete set null;

-- 1) جدول الطلبات: كل طلب مربوط بالوظيفة وبالمنشأة وبالموظف من التسجيلات
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  job_id uuid references public.jobs(id) on delete cascade,
  facility_reg_id bigint references public.registrations(id) on delete set null,
  facility_ref text,
  facility_name text,
  job_title text,
  worker_reg_id bigint references public.registrations(id) on delete set null,
  worker_ref text,
  worker_name text,
  worker_phone text,
  status text not null default 'pending' check (status in ('pending','accepted','rejected')),
  decided_at timestamptz,
  placement_id uuid references public.placements(id) on delete set null
);

create index if not exists applications_job_idx on public.applications (job_id);
create index if not exists applications_worker_idx on public.applications (worker_ref);
create index if not exists applications_facility_idx on public.applications (facility_ref);
create unique index if not exists applications_once_idx on public.applications (job_id, worker_ref);

-- 2) الحماية: الزائر ما يقراش الطلبات، بيدخل طلب «في الانتظار» بس، والقرار من الدوال
alter table public.applications enable row level security;
drop policy if exists applications_admin_all on public.applications;
create policy applications_admin_all on public.applications for all to authenticated using (true) with check (true);
drop policy if exists applications_insert_anon on public.applications;
create policy applications_insert_anon on public.applications for insert to anon with check (status = 'pending');
grant insert on public.applications to anon;
grant select, insert, update, delete on public.applications to authenticated;

-- 3) البلاغ مربوط بالتعيين
alter table public.problem_reports add column if not exists placement_id uuid references public.placements(id) on delete set null;

-- 4) التقديم: بيتكتب بالوصلات الصح، ومش بيتكرر
create or replace function public.apply_to_job(p_job uuid, p_worker_ref text, p_worker_name text, p_worker_phone text)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare j public.jobs; wr public.registrations; fr public.registrations; a public.applications;
begin
  select * into j from public.jobs where id = p_job and status = 'published';
  if not found then return jsonb_build_object('ok', false, 'error', 'job'); end if;
  select * into wr from public.registrations where ref = p_worker_ref and kind = 'worker' order by created_at desc limit 1;
  select * into fr from public.registrations where ref = j.facility_ref and kind = 'factory' order by created_at desc limit 1;
  begin
    insert into public.applications (job_id, facility_reg_id, facility_ref, facility_name, job_title, worker_reg_id, worker_ref, worker_name, worker_phone, status)
    values (j.id, fr.id, j.facility_ref, j.facility_name, j.role_text, wr.id, p_worker_ref, p_worker_name, p_worker_phone, 'pending')
    returning * into a;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'already');
  end;
  return jsonb_build_object('ok', true, 'id', a.id);
end $fn$;

-- 5) القرار: قبول أو رفض، والقبول بيعمل التعيين مربوط بالطلب والوظيفة
create or replace function public.decide_application(p_id uuid, p_status text)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare a public.applications; pl public.placements;
begin
  if p_status not in ('accepted','rejected') then return jsonb_build_object('ok', false, 'error', 'status'); end if;
  select * into a from public.applications where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'error', 'notfound'); end if;
  update public.applications set status = p_status, decided_at = now() where id = p_id;
  if p_status = 'accepted' and a.placement_id is null then
    insert into public.placements (worker_ref, factory_ref, worker_name, factory_name, contact_id, stage, start_date, job_id, application_id, worker_reg_id, facility_reg_id)
    values (coalesce(a.worker_reg_id::text, a.worker_ref), coalesce(a.facility_reg_id::text, a.facility_ref), a.worker_name, a.facility_name, a.id::text, 'hired', current_date, a.job_id, a.id, a.worker_reg_id, a.facility_reg_id)
    returning * into pl;
    update public.applications set placement_id = pl.id where id = a.id;
  end if;
  return jsonb_build_object('ok', true, 'status', p_status);
end $fn$;

-- 6) القراءة: العامل يشوف طلباته وتعييناته، والمنشأة تشوف اللي قدّم على وظايفها
create or replace function public.worker_applications(p_ref text)
returns setof public.applications language sql security definer set search_path = public as $fn$
  select a.* from public.applications a
  where a.worker_ref = p_ref
     or a.worker_reg_id in (select r.id from public.registrations r where r.ref = p_ref)
  order by a.created_at desc limit 100;
$fn$;

create or replace function public.facility_applications(p_ref text)
returns setof public.applications language sql security definer set search_path = public as $fn$
  select a.* from public.applications a
  where a.facility_ref = p_ref
     or a.facility_reg_id in (select r.id from public.registrations r where r.ref = p_ref)
  order by a.created_at desc limit 300;
$fn$;

create or replace function public.worker_placements(p_ref text)
returns setof public.placements language sql security definer set search_path = public as $fn$
  select p.* from public.placements p
  where p.worker_ref = p_ref
     or p.worker_reg_id in (select r.id from public.registrations r where r.ref = p_ref)
  order by p.created_at desc limit 50;
$fn$;

grant execute on function public.apply_to_job(uuid, text, text, text) to anon, authenticated;
grant execute on function public.decide_application(uuid, text) to anon, authenticated;
grant execute on function public.worker_applications(text) to anon, authenticated;
grant execute on function public.facility_applications(text) to anon, authenticated;
grant execute on function public.worker_placements(text) to anon, authenticated;
