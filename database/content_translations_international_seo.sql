-- Reference: applied in Supabase as migration content_translations_international_seo
-- The table stores reviewed EN/DE translations for the seven public catalog entities.
-- Run only in environments where the migration has not yet been applied.
create table if not exists public.content_translations(
 entity_type text not null check(entity_type in ('accommodations','motorcycles','experiences','destinations','travel_guides','blog_posts','events')),
 entity_id uuid not null,
 lang text not null check(lang in ('en','de')),
 title text not null default '', description text not null default '', body text not null default '',
 active boolean not null default false, reviewed_at timestamptz,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 primary key(entity_type,entity_id,lang),
 constraint localization_requires_content check(not active or (length(btrim(title))>=3 and length(btrim(description))>=20
 and (entity_type not in ('blog_posts','travel_guides') or length(btrim(body))>=40)))
);
create index if not exists content_translations_lang on public.content_translations(lang,entity_type) where active;
alter table public.content_translations enable row level security;
revoke all on public.content_translations from anon,authenticated;
grant select on public.content_translations to anon;
grant select,insert,update,delete on public.content_translations to authenticated;
create or replace function public.translation_source_is_live(p_type text,p_id uuid)
returns boolean language plpgsql stable security invoker set search_path=''
as $$begin return case p_type
when 'accommodations' then exists(select 1 from public.accommodations a where a.id=p_id and a.active and a.archived_at is null)
when 'motorcycles' then exists(select 1 from public.motorcycles a where a.id=p_id and a.active)
when 'experiences' then exists(select 1 from public.experiences a where a.id=p_id and a.active)
when 'destinations' then exists(select 1 from public.destinations a where a.id=p_id and a.active)
when 'travel_guides' then exists(select 1 from public.travel_guides a where a.id=p_id and a.active)
when 'blog_posts' then exists(select 1 from public.blog_posts a where a.id=p_id and a.status='published')
when 'events' then exists(select 1 from public.events a where a.id=p_id and a.active and coalesce(a.ends_at,a.starts_at,now())>=date_trunc('day',now() at time zone 'America/Managua') at time zone 'America/Managua')
else false end; end $$;
revoke all on function public.translation_source_is_live(text,uuid) from public;
grant execute on function public.translation_source_is_live(text,uuid) to anon,authenticated;
drop policy if exists content_translations_public on public.content_translations;
create policy content_translations_public on public.content_translations for select to anon,authenticated
 using(active and public.translation_source_is_live(entity_type,entity_id));
drop policy if exists content_translations_admin on public.content_translations;
create policy content_translations_admin on public.content_translations for all to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.active and p.role in ('admin','super_admin')))
 with check(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.active and p.role in ('admin','super_admin')));
create or replace function public.indexnow_translation_url(p_type text,p_id uuid,p_lang text)
returns text language plpgsql stable security definer set search_path=''
as $$declare route text;slug_value text;begin
 if p_lang not in ('en','de') then return null;end if;
 route=case p_type when 'accommodations' then 'hotel' when 'motorcycles' then 'moto' when 'experiences' then 'experiencia'
 when 'destinations' then 'destino' when 'travel_guides' then 'guia' when 'blog_posts' then 'blog'
 when 'events' then 'evento' else null end;
 if route is null then return null;end if;
 execute format('select slug from public.%I where id=$1',p_type) into slug_value using p_id;
 if slug_value is null then return null;end if;
 return 'https://ometepetravel.com/'||p_lang||'/'||route||'/'||public.indexnow_slug(slug_value);
end $$;
revoke all on function public.indexnow_translation_url(text,uuid,text) from public,anon,authenticated;
create or replace function public.indexnow_localization_changed()
returns trigger language plpgsql security definer set search_path=''
as $$declare r public.content_translations%rowtype;u text;category text;begin
 if TG_OP='DELETE' then r=OLD;else r=NEW;end if;
 if TG_OP='UPDATE' and to_jsonb(NEW)=to_jsonb(OLD) then return NEW;end if;
 if (TG_OP='DELETE' and OLD.active) or (TG_OP='UPDATE' and OLD.active) or (TG_OP<>'DELETE' and NEW.active) then
  u=public.indexnow_translation_url(r.entity_type,r.entity_id,r.lang);
  if u is not null then perform public.indexnow_enqueue_url(u,'translation:'||TG_OP);end if;
  category=case r.entity_type when 'accommodations' then 'hoteles' when 'motorcycles' then 'motos' when 'experiences' then 'actividades'
   when 'destinations' then 'destinos' when 'travel_guides' then 'guias' when 'blog_posts' then 'blog'
   when 'events' then 'eventos-y-promociones' end;
  if category is not null then perform public.indexnow_enqueue_url('https://ometepetravel.com/'||r.lang||'/'||category,'translation:listing');end if;
 end if;
 if TG_OP='DELETE' then return OLD;else return NEW;end if;
end $$;
revoke all on function public.indexnow_localization_changed() from public,anon,authenticated;
drop trigger if exists indexnow_localization_change on public.content_translations;
create trigger indexnow_localization_change after insert or update or delete on public.content_translations
 for each row execute function public.indexnow_localization_changed();
