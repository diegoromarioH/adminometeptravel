-- Auditoría Sergio: unificar solo los dos slugs antiguos en mayúsculas.
-- Los IDs y todos los registros se conservan. Sin eliminación de tablas.
begin;
do $$
begin
 if exists(select 1 from public.destinations where slug='centro-puma')
    and exists(select 1 from public.destinations where slug='centro-PUMA')
 then raise exception 'Destino centro-puma already exists; no normalization done';
 end if;
 if exists(select 1 from public.experiences where slug='danza-nicaragua')
    and exists(select 1 from public.experiences where slug='Danza-nicaragua')
 then raise exception 'Experiencia danza-nicaragua already exists; no normalization done';
 end if;
end $$;
update public.destinations set slug='centro-puma',updated_at=now() where slug='centro-PUMA';
update public.experiences set slug='danza-nicaragua',updated_at=now() where slug='Danza-nicaragua';
commit;
