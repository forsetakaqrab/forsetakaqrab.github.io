-- ==========================================================================
-- ملف العامل الحقيقي: تسجيله من registrations وكل اللي مربوط بيه، بمفتاح
-- التعديل اللي على جهازه (record.editKey). مفيش صف بيتقرا من غير المفتاح ده.
-- ==========================================================================
create or replace function public.worker_file(p_ref text, p_key text)
returns jsonb
language plpgsql security definer set search_path = public as $fn$
declare reg public.registrations; out jsonb;
begin
  if coalesce(trim(p_ref), '') = '' or coalesce(trim(p_key), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'missing');
  end if;

  /* الصفوف الجديدة محمية بمفتاح التعديل اللي على جهاز صاحبها.
     الصفوف القديمة اللي اتسجلت قبل ما المفتاح يتخزن بتتفتح بالـ ref زي الأول
     (يعني مفيش حماية أقل من اللي كانت)، وأي تسجيل جديد بياخد مفتاح. */
  select * into reg from public.registrations
   where ref = p_ref and kind = 'worker'
     and (coalesce(record->>'editKey', '') = '' or record->>'editKey' = p_key)
   limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'notfound');
  end if;

  out := jsonb_build_object(
    'ok', true,
    'reg', jsonb_build_object(
      'id', reg.id, 'name', reg.name, 'phone', reg.phone, 'markaz', reg.markaz,
      'created_at', reg.created_at, 'record', reg.record
    ),
    'applications', coalesce((
      select jsonb_agg(to_jsonb(a) order by a.created_at desc)
      from public.applications a where a.worker_ref = p_ref), '[]'::jsonb),
    'placements', coalesce((
      select jsonb_agg(to_jsonb(p) order by p.created_at desc)
      from public.placements p where p.worker_ref = p_ref), '[]'::jsonb),
    'ratings_in', coalesce((
      select jsonb_agg(to_jsonb(r) order by r.created_at desc)
      from public.ratings r
      where r.worker_reg_id = reg.id and r.by_side = 'facility'), '[]'::jsonb),
    'ratings_out', coalesce((
      select jsonb_agg(to_jsonb(r) order by r.created_at desc)
      from public.ratings r
      where r.worker_reg_id = reg.id and r.by_side = 'worker'), '[]'::jsonb),
    'training', coalesce((
      select jsonb_agg(to_jsonb(t) order by t.created_at desc)
      from public.training_requests t where t.worker_ref = p_ref), '[]'::jsonb),
    'tickets', coalesce((
      select jsonb_agg(to_jsonb(k) order by k.created_at desc)
      from public.support_tickets k where k.worker_ref = p_ref), '[]'::jsonb),
    'offers', coalesce((
      select jsonb_agg(to_jsonb(o) order by o.created_at desc)
      from public.exchange_offers o where o.facility_ref = p_ref), '[]'::jsonb)
  );

  return out;
end $fn$;

grant execute on function public.worker_file(text, text) to anon, authenticated;
