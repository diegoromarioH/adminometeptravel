-- Separación de rutas terrestres de Ometepe Travel.
-- Esta carga conserva los horarios que hoy muestra la referencia pública,
-- pero los deja editables desde el panel. Las notas indican qué debe confirmar
-- el equipo antes de considerarlos definitivos.

begin;

-- La ruta combinada deja de publicarse. Sus horarios se conservan como
-- histórico inactivo para no perder información.
update public.land_transport_routes
set active = false,
    notes = 'Ruta reemplazada por registros separados: Altagracia → Balgüe y Altagracia → Mérida.'
where slug = 'altagracia-balgue-merida';

update public.land_transport_schedules
set active = false
where route_id = (
  select id
  from public.land_transport_routes
  where slug = 'altagracia-balgue-merida'
);

-- Actualiza si ya existe y crea si falta. La operación es idempotente.
with desired(slug, name, origin, destination, transport_type, notes, fare_text, sort_order) as (
  values
    ('moyogalpa-balgue', 'Moyogalpa → Balgüe', 'Moyogalpa', 'Balgüe', 'Bus',
     'Horario de referencia pendiente de confirmación. Algunas fuentes publican 10:20 a. m. y 3:45 p. m.; confirmar el primer viaje.',
     'C$ 22', 1),
    ('altagracia-balgue', 'Altagracia → Balgüe', 'Altagracia', 'Balgüe', 'Bus',
     'Horario de referencia pendiente de confirmación.',
     'C$ 22', 2),
    ('altagracia-merida', 'Altagracia → Mérida', 'Altagracia', 'Mérida', 'Bus',
     'Horario de referencia pendiente de confirmación. Hay diferencias entre fuentes para la salida de la tarde.',
     'C$ 35', 3)
)
update public.land_transport_routes r
set name = d.name,
    origin = d.origin,
    destination = d.destination,
    transport_type = d.transport_type,
    notes = d.notes,
    fare_text = d.fare_text,
    sort_order = d.sort_order,
    active = true
from desired d
where r.slug = d.slug;

with desired(slug, name, origin, destination, transport_type, notes, fare_text, sort_order) as (
  values
    ('moyogalpa-balgue', 'Moyogalpa → Balgüe', 'Moyogalpa', 'Balgüe', 'Bus',
     'Horario de referencia pendiente de confirmación. Algunas fuentes publican 10:20 a. m. y 3:45 p. m.; confirmar el primer viaje.',
     'C$ 22', 1),
    ('altagracia-balgue', 'Altagracia → Balgüe', 'Altagracia', 'Balgüe', 'Bus',
     'Horario de referencia pendiente de confirmación.',
     'C$ 22', 2),
    ('altagracia-merida', 'Altagracia → Mérida', 'Altagracia', 'Mérida', 'Bus',
     'Horario de referencia pendiente de confirmación. Hay diferencias entre fuentes para la salida de la tarde.',
     'C$ 35', 3)
)
insert into public.land_transport_routes
  (name, slug, origin, destination, transport_type, notes, fare_text, active, sort_order)
select d.name, d.slug, d.origin, d.destination, d.transport_type, d.notes, d.fare_text, true, d.sort_order
from desired d
where not exists (
  select 1 from public.land_transport_routes r where r.slug = d.slug
);

-- Horarios de referencia actuales, separados por ruta.
with route_times(slug, departure_time, sort_order) as (
  values
    ('moyogalpa-balgue', '08:20'::time, 1),
    ('moyogalpa-balgue', '10:15'::time, 2),
    ('moyogalpa-balgue', '15:45'::time, 3),
    ('altagracia-balgue', '04:30'::time, 1),
    ('altagracia-balgue', '09:30'::time, 2),
    ('altagracia-balgue', '11:30'::time, 3),
    ('altagracia-balgue', '13:30'::time, 4),
    ('altagracia-balgue', '16:30'::time, 5),
    ('altagracia-merida', '10:00'::time, 1),
    ('altagracia-merida', '13:00'::time, 2),
    ('altagracia-merida', '15:30'::time, 3),
    ('altagracia-merida', '16:00'::time, 4),
    ('altagracia-merida', '18:00'::time, 5)
)
insert into public.land_transport_schedules
  (route_id, departure_time, days, notes, active, sort_order)
select
  r.id,
  rt.departure_time,
  array['lun','mar','mie','jue','vie','sab','dom']::text[],
  'Horario de referencia pendiente de confirmación.',
  true,
  rt.sort_order
from route_times rt
join public.land_transport_routes r on r.slug = rt.slug
where not exists (
  select 1
  from public.land_transport_schedules s
  where s.route_id = r.id
    and s.departure_time = rt.departure_time
);

commit;

-- Verificación rápida:
select
  r.name,
  r.active,
  r.fare_text,
  count(s.id) filter (where s.active) as horarios_activos
from public.land_transport_routes r
left join public.land_transport_schedules s on s.route_id = r.id
where r.slug in ('moyogalpa-balgue', 'altagracia-balgue', 'altagracia-merida')
group by r.id, r.name, r.active, r.fare_text
order by r.sort_order;
