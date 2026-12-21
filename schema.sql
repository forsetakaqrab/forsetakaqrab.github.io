-- فرصتك أقرب — جداول المتابعة والباقات
-- شغّله مرة واحدة: Supabase > SQL Editor > New query > الصق > Run
-- الجداول دي للإدارة بس (مسجّل دخول). الزائر العادي مش بيشوفها ولا يكتب فيها.

create table if not exists public.placements (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  worker_ref     text,            -- registrations.id بتاع الموظف
  factory_ref    text,            -- registrations.id بتاع المنشأة (لو متسجلة)
  worker_name    text,
  factory_name   text,
  contact_id     text,            -- contact_requests.id اللي اتحولت منه المطابقة
  stage          text not null default 'contacted'
                 check (stage in ('contacted','interview','hired','working','ended','problem','cancelled')),
  start_date     date,
  factory_rating smallint check (factory_rating between 1 and 5),  -- تقييم المنشأة للموظف
  worker_rating  smallint check (worker_rating  between 1 and 5),  -- تقييم الموظف للمنشأة
  issue          text,            -- وصف المشكلة
  resolution     text,            -- الحل اللي اتعمل
  note           text
);

create table if not exists public.subscriptions (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  factory_ref  text,
  factory_name text,
  plan         text not null default 'monthly_basic',
  amount       numeric not null default 0,
  starts_on    date not null default current_date,
  ends_on      date not null,
  paid         boolean not null default false,
  status       text not null default 'active' check (status in ('active','cancelled')),
  note         text
);

create index if not exists placements_stage_idx on public.placements (stage);
create index if not exists subscriptions_ends_idx on public.subscriptions (ends_on);

alter table public.placements    enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists admin_all on public.placements;
drop policy if exists admin_all on public.subscriptions;
create policy admin_all on public.placements    for all to authenticated using (true) with check (true);
create policy admin_all on public.subscriptions for all to authenticated using (true) with check (true);

grant select, insert, update, delete on public.placements, public.subscriptions to authenticated;
