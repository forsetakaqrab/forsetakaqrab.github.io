select 'guard' as k, pg_get_functiondef(p.oid) as v
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'jobs_guard'
union all
select 'pol', policyname || ' | ' || cmd || ' | ' || array_to_string(roles, ',') || ' | ' || coalesce(qual, '-') || ' | ' || coalesce(with_check, '-')
from pg_policies where schemaname = 'public'
union all
select 'col', table_name || '.' || column_name || ' ' || data_type
from information_schema.columns
where table_schema = 'public' and table_name in ('jobs', 'placements', 'registrations');
