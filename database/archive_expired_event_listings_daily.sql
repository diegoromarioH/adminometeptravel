-- Mark dated past events inactive; preserve events without a concrete end date for review.
create or replace function public.archive_expired_events()
returns integer language plpgsql security definer set search_path=''
as $$
declare changed integer;
begin
 update public.events set active=false,updated_at=now()
 where active=true and ends_at is not null and ends_at < now();
 get diagnostics changed=row_count;
 return changed;
end $$;
revoke all on function public.archive_expired_events() from public,anon,authenticated;
select public.archive_expired_events() as archived;
do $$
begin
 if not exists(select 1 from cron.job where jobname='ometepetravel-expired-events') then
  perform cron.schedule('ometepetravel-expired-events','15 6 * * *',
    'select public.archive_expired_events();');
 end if;
end $$;
