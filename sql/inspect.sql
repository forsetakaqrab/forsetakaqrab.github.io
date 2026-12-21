select 'fn' as k, pg_get_functiondef(p.oid) as v
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('facility_jobs','registration_exists','registration_status')
union all
select 'trg', pg_get_triggerdef(t.oid)
from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname = 'jobs' and not t.tgisinternal;
