-- Ometepe Travel: server-side IndexNow queue for every catalog mutation.
create table if not exists public.indexnow_jobs (
 id bigint generated always as identity primary key,
 url text not null check (length(url) between 25 and 1000 and url like 'https://ometepetravel.com/%'),
 reason text not null default 'catalog',
 status text not null default 'pending' check (status in ('pending','key_fetch','submitting','retry','sent','failed')),
 attempts integer not null default 0,
 request_id bigint,
 requested_at timestamptz,
 next_attempt_at timestamptz not null default now(),
 last_http_status integer,
 last_error text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 sent_at timestamptz
);
create unique index if not exists indexnow_jobs_open_url
 on public.indexnow_jobs(url) where status in ('pending','key_fetch','submitting','retry');
create index if not exists indexnow_jobs_due on public.indexnow_jobs(status,next_attempt_at);
alter table public.indexnow_jobs enable row level security;
revoke all on public.indexnow_jobs from anon,authenticated;
grant select on public.indexnow_jobs to authenticated;
create policy "indexnow_admin_history" on public.indexnow_jobs for select to authenticated
 using (exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.active is true and p.role in ('admin','super_admin')));

create or replace function public.indexnow_enqueue_url(p_url text,p_reason text default 'catalog')
returns void language plpgsql security definer set search_path = ''
as $$
begin
 if p_url is null or length(p_url)>1000 or p_url !~ '^https://ometepetravel[.]com/[a-zA-Z0-9_~%./-]*$' then return; end if;
 insert into public.indexnow_jobs(url,reason,status,next_attempt_at,updated_at)
 values(p_url,left(coalesce(p_reason,'catalog'),100),'pending',now(),now())
 on conflict (url) where status in ('pending','key_fetch','submitting','retry')
 do update set status='pending',reason=excluded.reason,next_attempt_at=now(),
  request_id=null,requested_at=null,updated_at=now();
end $$;
revoke all on function public.indexnow_enqueue_url(text,text) from public,anon,authenticated;

create or replace function public.indexnow_slug(p_slug text)
returns text language plpgsql immutable set search_path = ''
as $$
declare bytes bytea; idx int; b int; result text='';
begin
 if p_slug is null or p_slug='' or length(p_slug)>400 or p_slug in ('.','..') then return null; end if;
 bytes=convert_to(p_slug,'UTF8');
 for idx in 0..length(bytes)-1 loop
  b=get_byte(bytes,idx);
  if (b between 48 and 57) or (b between 65 and 90) or (b between 97 and 122) or b in (45,46,95,126) then
   result=result||chr(b);
  else
   result=result||'%'||upper(lpad(to_hex(b),2,'0'));
  end if;
 end loop;
 return result;
end $$;
revoke all on function public.indexnow_slug(text) from public,anon,authenticated;

create or replace function public.indexnow_catalog_changed()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare prefix text; category_url text; old_r jsonb='{}'::jsonb;new_r jsonb='{}'::jsonb;
 old_slug text;new_slug text;old_visible boolean=false;new_visible boolean=false;
 old_url text;new_url text;
begin
 case TG_TABLE_NAME
  when 'accommodations' then prefix='hotel';category_url='/hoteles';
  when 'motorcycles' then prefix='moto';category_url='/motos';
  when 'experiences' then prefix='experiencia';category_url='/actividades';
  when 'destinations' then prefix='destino';category_url='/destinos';
  when 'travel_guides' then prefix='guia';category_url='/guias';
  when 'blog_posts' then prefix='blog';category_url='/blog';
  when 'events' then prefix='evento';category_url='/eventos-y-promociones';
  else raise exception 'Unsupported IndexNow table: %',TG_TABLE_NAME;
 end case;
 if TG_OP<>'INSERT' then old_r=to_jsonb(OLD); end if;
 if TG_OP<>'DELETE' then new_r=to_jsonb(NEW); end if;
 if TG_OP='UPDATE' and old_r=new_r then return NEW; end if;
 old_slug=public.indexnow_slug(old_r->>'slug');
 new_slug=public.indexnow_slug(new_r->>'slug');
 if TG_TABLE_NAME='blog_posts' then
   old_visible=old_r->>'status'='published';
   new_visible=new_r->>'status'='published';
 else
   old_visible=coalesce((old_r->>'active')::boolean,false);
   new_visible=coalesce((new_r->>'active')::boolean,false);
 end if;
 if TG_TABLE_NAME='accommodations' then
   old_visible=old_visible and (old_r->>'archived_at') is null;
   new_visible=new_visible and (new_r->>'archived_at') is null;
 end if;
 if old_visible and old_slug is not null then old_url='https://ometepetravel.com/'||prefix||'/'||old_slug; end if;
 if new_visible and new_slug is not null then new_url='https://ometepetravel.com/'||prefix||'/'||new_slug; end if;
 if old_url is not null then perform public.indexnow_enqueue_url(old_url,TG_TABLE_NAME||':'||TG_OP); end if;
 if new_url is not null then perform public.indexnow_enqueue_url(new_url,TG_TABLE_NAME||':'||TG_OP); end if;
 if old_url is not null or new_url is not null then
   perform public.indexnow_enqueue_url('https://ometepetravel.com'||category_url,TG_TABLE_NAME||':listing');
 end if;
 if TG_OP='DELETE' then return OLD; else return NEW; end if;
end $$;
revoke all on function public.indexnow_catalog_changed() from public,anon,authenticated;
drop trigger if exists indexnow_catalog_change on public.accommodations;
create trigger indexnow_catalog_change after insert or update or delete on public.accommodations for each row execute function public.indexnow_catalog_changed();
drop trigger if exists indexnow_catalog_change on public.motorcycles;
create trigger indexnow_catalog_change after insert or update or delete on public.motorcycles for each row execute function public.indexnow_catalog_changed();
drop trigger if exists indexnow_catalog_change on public.experiences;
create trigger indexnow_catalog_change after insert or update or delete on public.experiences for each row execute function public.indexnow_catalog_changed();
drop trigger if exists indexnow_catalog_change on public.destinations;
create trigger indexnow_catalog_change after insert or update or delete on public.destinations for each row execute function public.indexnow_catalog_changed();
drop trigger if exists indexnow_catalog_change on public.travel_guides;
create trigger indexnow_catalog_change after insert or update or delete on public.travel_guides for each row execute function public.indexnow_catalog_changed();
drop trigger if exists indexnow_catalog_change on public.blog_posts;
create trigger indexnow_catalog_change after insert or update or delete on public.blog_posts for each row execute function public.indexnow_catalog_changed();
drop trigger if exists indexnow_catalog_change on public.events;
create trigger indexnow_catalog_change after insert or update or delete on public.events for each row execute function public.indexnow_catalog_changed();

-- Worker: GET the currently published public verification key each time; never store a private credential.
create or replace function public.indexnow_process_queue(p_limit int default 20)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare j public.indexnow_jobs%rowtype; response record; req bigint; key_text text; handled integer=0; started integer=0;
 retries int; delay_minutes int;
begin
 if p_limit<1 or p_limit>100 then raise exception 'Invalid batch size'; end if;
 for j in select * from public.indexnow_jobs
   where status in ('key_fetch','submitting')
   order by requested_at asc nulls first limit p_limit for update skip locked
 loop
  select status_code,content,error_msg,timed_out into response
    from net._http_response where id=j.request_id;
  if not found and j.requested_at>now()-interval '4 minutes' then continue; end if;
  if not found then
   response.status_code=null;response.content=null;response.error_msg='Request timeout';response.timed_out=true;
  end if;
  if j.status='key_fetch' and response.status_code=200
     and btrim(coalesce(response.content,'')) ~ '^[A-Za-z0-9-]{8,128}$' then
   key_text=btrim(response.content);
   select net.http_post(
     url:='https://api.indexnow.org/indexnow',
     body:=pg_catalog.jsonb_build_object('host','ometepetravel.com','key',key_text,
       'keyLocation','https://ometepetravel.com/indexnow-key.txt',
       'urlList',pg_catalog.jsonb_build_array(j.url)),
     headers:='{"Content-Type":"application/json"}'::jsonb
   ) into req;
   update public.indexnow_jobs set status='submitting',request_id=req,requested_at=now(),
     attempts=j.attempts+1,updated_at=now(),last_error=null
   where id=j.id;
  elsif j.status='submitting' and response.status_code in (200,202) then
   update public.indexnow_jobs set status='sent',sent_at=now(),updated_at=now(),
      last_http_status=response.status_code,last_error=null
   where id=j.id;
  else
   retries=j.attempts+1;
   delay_minutes=least(1440,(power(2,least(retries,10)))::int);
   update public.indexnow_jobs set status=case when retries>=12 then 'failed' else 'retry' end,
    attempts=retries,request_id=null,requested_at=null,
    next_attempt_at=now()+pg_catalog.make_interval(mins=>delay_minutes),
    last_http_status=response.status_code,
    last_error=left(coalesce(response.error_msg,'HTTP '||coalesce(response.status_code::text,'timeout')),400),
    updated_at=now()
   where id=j.id;
  end if;
  handled=handled+1;
 end loop;
 for j in select * from public.indexnow_jobs
   where status in ('pending','retry') and next_attempt_at<=now()
   order by next_attempt_at,id limit p_limit for update skip locked
 loop
  select net.http_get('https://ometepetravel.com/indexnow-key.txt')
   into req;
  update public.indexnow_jobs set status='key_fetch',request_id=req,
   requested_at=now(),updated_at=now(),last_error=null where id=j.id;
  started=started+1;
 end loop;
 return pg_catalog.jsonb_build_object('processed',handled,'started',started);
end $$;
revoke all on function public.indexnow_process_queue(int) from public,anon,authenticated;

create or replace function public.indexnow_retry_failed(p_limit int default 30)
returns integer language plpgsql security definer set search_path = ''
as $$
declare changed int=0;
begin
 if (select count(*) from public.profiles p where p.id=auth.uid() and p.active and p.role in ('admin','super_admin'))<>1 then
   raise exception 'Not authorized';
 end if;
 if p_limit<1 or p_limit>100 then raise exception 'Invalid limit'; end if;
 with chosen as (
   select id from public.indexnow_jobs where status='failed' order by updated_at limit p_limit for update skip locked
 )
 update public.indexnow_jobs j set status='retry',attempts=0,next_attempt_at=now(),
   updated_at=now(),last_error=null,request_id=null,requested_at=null
 from chosen where j.id=chosen.id;
 get diagnostics changed=row_count;
 return changed;
end $$;
revoke all on function public.indexnow_retry_failed(int) from public,anon;
grant execute on function public.indexnow_retry_failed(int) to authenticated;
select cron.schedule('ometepetravel-indexnow','* * * * *','select public.indexnow_process_queue(20);');
