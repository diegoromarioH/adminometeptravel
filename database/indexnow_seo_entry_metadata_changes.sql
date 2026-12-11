-- Notify IndexNow when public SEO metadata changes, including noindex or deactivation.
create or replace function public.indexnow_seo_url(p_type text,p_slug text,p_lang text)
returns text language plpgsql immutable set search_path=''
as $$
declare route text;suffix text;
begin
 if p_lang not in ('es','en','de') then return null;end if;
 if p_type='page' then
  if p_slug is null or p_slug !~ '^(/[a-z0-9-]*)?$' then return null;end if;
  suffix=trim(both '/' from p_slug);
 else
  if p_type not in ('hotel','moto','experiencia','destino','guia','blog','evento') then return null;end if;
  suffix=public.indexnow_slug(p_slug);
  if suffix is null then return null;end if;
  suffix=p_type||'/'||suffix;
 end if;
 route=case when p_lang='es' then '' else p_lang||'/' end;
 return 'https://ometepetravel.com/'||route||suffix;
end $$;
revoke all on function public.indexnow_seo_url(text,text,text) from public,anon,authenticated;
create or replace function public.indexnow_seo_changed()
returns trigger language plpgsql security definer set search_path=''
as $$
declare old_url text;new_url text;
begin
 if TG_OP='UPDATE' and to_jsonb(NEW)=to_jsonb(OLD) then return NEW;end if;
 if TG_OP<>'INSERT' then
  old_url=public.indexnow_seo_url(OLD.target_type,OLD.target_slug,OLD.language);
  if old_url is not null and OLD.active then
   perform public.indexnow_enqueue_url(old_url,'seo:'||TG_OP);
  end if;
 end if;
 if TG_OP<>'DELETE' then
  new_url=public.indexnow_seo_url(NEW.target_type,NEW.target_slug,NEW.language);
  if new_url is not null and NEW.active then
   perform public.indexnow_enqueue_url(new_url,'seo:'||TG_OP);
  end if;
 end if;
 if TG_OP='DELETE' then return OLD;else return NEW;end if;
end $$;
revoke all on function public.indexnow_seo_changed() from public,anon,authenticated;
drop trigger if exists indexnow_seo_changed on public.seo_entries;
create trigger indexnow_seo_changed after insert or update or delete on public.seo_entries
for each row execute function public.indexnow_seo_changed();
