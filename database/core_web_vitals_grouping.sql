-- Add actual per-device p75 across all pages (not an average of page percentiles).
create or replace function public.core_web_vitals_summary(p_days integer default 28)
returns table(metric text,device text,page text,samples bigint,p75 numeric,good_percent numeric,last_sample timestamptz)
language sql stable security invoker set search_path=''
as $$
 with measured as (
  select upper(replace(a.event_name,'web_vital_','')) as metric,
    coalesce(nullif(a.device,''),'unknown') as device,
    coalesce(nullif(a.page,''),'/') as page,
    case when (a.metadata->>'value') ~ '^[0-9]+(\.[0-9]+)?$'
      then (a.metadata->>'value')::double precision else null end as value,
    a.created_at
  from public.analytics_events a
  where a.event_name in ('web_vital_lcp','web_vital_inp','web_vital_cls')
    and a.created_at >= now()-pg_catalog.make_interval(days=>greatest(1,least(coalesce(p_days,28),90)))
 )
 select m.metric,m.device,
   case when grouping(m.page)=1 then '__ALL__' else m.page end as page,
   count(*)::bigint as samples,
   round((percentile_cont(0.75) within group(order by m.value))::numeric,3) as p75,
   round((100.0*count(*) filter(where case m.metric
       when 'LCP' then m.value<=2500 when 'INP' then m.value<=200
       when 'CLS' then m.value<=0.1 else false end
   )/nullif(count(*),0))::numeric,1) as good_percent,
   max(m.created_at) as last_sample
 from measured m
 where m.value is not null and m.value>=0
   and ((m.metric='CLS' and m.value<=10) or (m.metric in ('LCP','INP') and m.value<=600000))
 group by grouping sets ((m.metric,m.device,m.page),(m.metric,m.device))
 order by samples desc,m.metric,m.device,m.page;
$$;
revoke all on function public.core_web_vitals_summary(integer) from public,anon;
grant execute on function public.core_web_vitals_summary(integer) to authenticated;
