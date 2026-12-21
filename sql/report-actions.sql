-- إجراء المنصة على البلاغ بيتسجل على البلاغ نفسه وعلى التعيين اللي هو مربوط بيه
create or replace function public.platform_action(p_report uuid, p_action text)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare r public.problem_reports;
begin
  if p_action not in ('alert','replace','suspend','closed') then
    return jsonb_build_object('ok', false, 'error', 'action');
  end if;
  select * into r from public.problem_reports where id = p_report;
  if not found then return jsonb_build_object('ok', false, 'error', 'notfound'); end if;
  update public.problem_reports
     set action = p_action, status = p_action, acted_at = now()
   where id = p_report;
  if r.placement_id is not null then
    if p_action = 'replace' then
      update public.placements set stage = 'problem', updated_at = now() where id = r.placement_id;
    elsif p_action = 'suspend' then
      update public.placements set stage = 'ended', updated_at = now() where id = r.placement_id;
    end if;
  end if;
  return jsonb_build_object('ok', true, 'action', p_action, 'placement', r.placement_id);
end $fn$;

grant execute on function public.platform_action(uuid, text) to authenticated;

-- بلاغات الموظف على تعييناته الحقيقية
create or replace function public.worker_placement_reports(p_ref text)
returns setof public.problem_reports language sql security definer set search_path = public as $fn$
  select r.* from public.problem_reports r
  where r.placement_id in (
    select p.id from public.placements p
    where p.worker_ref = p_ref
       or p.worker_reg_id in (select x.id from public.registrations x where x.ref = p_ref)
  )
  order by r.created_at desc limit 200;
$fn$;

grant execute on function public.worker_placement_reports(text) to anon, authenticated;
