-- تقييم التعيين: العامل بيقيّم المكان، والمنشأة بتقيّم الموظف، والتقييم بيتسجل على التعيين نفسه
create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  placement_id uuid references public.placements(id) on delete cascade,
  worker_reg_id bigint references public.registrations(id) on delete set null,
  facility_reg_id bigint references public.registrations(id) on delete set null,
  by_side text not null check (by_side in ('worker','facility')),
  dims jsonb not null default '{}'::jsonb,
  score numeric check (score is null or (score >= 1 and score <= 5)),
  note text
);
create unique index if not exists ratings_once_idx on public.ratings (placement_id, by_side);
create index if not exists ratings_placement_idx on public.ratings (placement_id);

alter table public.ratings enable row level security;
drop policy if exists ratings_admin_all on public.ratings;
create policy ratings_admin_all on public.ratings for all to authenticated using (true) with check (true);
grant select, insert, update, delete on public.ratings to authenticated;

create or replace function public.rate_placement(p_placement uuid, p_side text, p_dims jsonb, p_score numeric, p_note text)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare p public.placements;
begin
  if p_side not in ('worker','facility') then return jsonb_build_object('ok', false, 'error', 'side'); end if;
  select * into p from public.placements where id = p_placement;
  if not found then return jsonb_build_object('ok', false, 'error', 'notfound'); end if;
  if p_score is null or p_score < 1 or p_score > 5 then return jsonb_build_object('ok', false, 'error', 'score'); end if;
  insert into public.ratings (placement_id, worker_reg_id, facility_reg_id, by_side, dims, score, note)
  values (p_placement, p.worker_reg_id, p.facility_reg_id, p_side, coalesce(p_dims, '{}'::jsonb), p_score, nullif(p_note, ''))
  on conflict (placement_id, by_side) do update
    set dims = excluded.dims, score = excluded.score, note = excluded.note, created_at = now();
  return jsonb_build_object('ok', true);
end $fn$;

grant execute on function public.rate_placement(uuid, text, jsonb, numeric, text) to anon, authenticated;

create or replace function public.worker_placement_ratings(p_ref text)
returns setof public.ratings language sql security definer set search_path = public as $fn$
  select r.* from public.ratings r
  where r.placement_id in (
    select p.id from public.placements p
    where p.worker_ref = p_ref
       or p.worker_reg_id in (select x.id from public.registrations x where x.ref = p_ref)
  )
  order by r.created_at desc limit 200;
$fn$;

grant execute on function public.worker_placement_ratings(text) to anon, authenticated;
