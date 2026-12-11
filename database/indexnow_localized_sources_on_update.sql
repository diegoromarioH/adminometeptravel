-- IndexNow: source edits must notify translated EN/DE URLs as well as the ES original.
create or replace function public.indexnow_localized_source_changed()
returns trigger language plpgsql security definer set search_path=''
as $$
declare oldr jsonb='{}'::jsonb;newr jsonb='{}'::jsonb; old_live boolean=false;new_live boolean=false;
 prefix text; id_value uuid; old_slug text;new_slug text; language record;
begin
 prefix=case TG_TABLE_NAME
  when 'accommodations' then 'hotel' when 'motorcycles' then 'moto'
  when 'experiences' then 'experiencia' when 'destinations' then 'destino'
  when 'travel_guides' then 'guia' when 'blog_posts' then 'blog'
  when 'events' then 'evento' else null end;
 if prefix is null then return coalesce(NEW,OLD);end if;
 if TG_OP<>'INSERT' then oldr=to_jsonb(OLD);end if;
 if TG_OP<>'DELETE' then newr=to_jsonb(NEW);end if;
 if TG_OP='UPDATE' and oldr=newr then return NEW;end if;
 id_value=coalesce((newr->>'id')::uuid,(oldr->>'id')::uuid);
 old_slug=public.indexnow_slug(oldr->>'slug');new_slug=public.indexnow_slug(newr->>'slug');
 if TG_TABLE_NAME='blog_posts' then
  old_live=oldr->>'status'='published';new_live=newr->>'status'='published';
 else
  old_live=coalesce((oldr->>'active')::boolean,false);
  new_live=coalesce((newr->>'active')::boolean,false);
 end if;
 if TG_TABLE_NAME='accommodations' then
  old_live=old_live and oldr->>'archived_at' is null;
  new_live=new_live and newr->>'archived_at' is null;
 end if;
 for language in select lang from public.content_translations
   where entity_type=TG_TABLE_NAME and entity_id=id_value and active=true
 loop
  if old_live and old_slug is not null then
   perform public.indexnow_enqueue_url('https://ometepetravel.com/'||language.lang||'/'||prefix||'/'||old_slug,TG_TABLE_NAME||':localized-old');
  end if;
  if new_live and new_slug is not null then
   perform public.indexnow_enqueue_url('https://ometepetravel.com/'||language.lang||'/'||prefix||'/'||new_slug,TG_TABLE_NAME||':localized-new');
  end if;
 end loop;
 if TG_OP='DELETE' then return OLD;else return NEW;end if;
end $$;
revoke all on function public.indexnow_localized_source_changed() from public,anon,authenticated;
drop trigger if exists indexnow_localized_source_change on public.accommodations;
create trigger indexnow_localized_source_change after update or delete on public.accommodations for each row execute function public.indexnow_localized_source_changed();
drop trigger if exists indexnow_localized_source_change on public.motorcycles;
create trigger indexnow_localized_source_change after update or delete on public.motorcycles for each row execute function public.indexnow_localized_source_changed();
drop trigger if exists indexnow_localized_source_change on public.experiences;
create trigger indexnow_localized_source_change after update or delete on public.experiences for each row execute function public.indexnow_localized_source_changed();
drop trigger if exists indexnow_localized_source_change on public.destinations;
create trigger indexnow_localized_source_change after update or delete on public.destinations for each row execute function public.indexnow_localized_source_changed();
drop trigger if exists indexnow_localized_source_change on public.travel_guides;
create trigger indexnow_localized_source_change after update or delete on public.travel_guides for each row execute function public.indexnow_localized_source_changed();
drop trigger if exists indexnow_localized_source_change on public.blog_posts;
create trigger indexnow_localized_source_change after update or delete on public.blog_posts for each row execute function public.indexnow_localized_source_changed();
drop trigger if exists indexnow_localized_source_change on public.events;
create trigger indexnow_localized_source_change after update or delete on public.events for each row execute function public.indexnow_localized_source_changed();
