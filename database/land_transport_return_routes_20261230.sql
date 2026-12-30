-- Rutas de regreso terrestres de Ometepe Travel.
-- Los horarios se cargan como referencia provisional y quedan editables
-- desde el panel hasta confirmar la información oficial.

begin;

with desired(slug, name, origin, destination, transport_type, notes, fare_text, sort_order) as (
  values
    ('balgue-moyogalpa', 'Balgüe → Moyogalpa', 'Balgüe', 'Moyogalpa', 'Bus',
     'Horario de regreso de referencia pendiente de confirmación.',
     'Consultar tarifa', 4),
    ('balgue-altagracia', 'Balgüe → Altagracia', 'Balgüe', 'Altagracia', 'Bus',
     'Horario de regreso de referencia pendiente de confirmación. Las salidas de 5:30 a. m. y 1:30 p. m. continúan hacia Moyogalpa.',
     'C$ 22', 5),
    ('merida-altagracia', 'Mérida → Altagracia', 'Mérida', 'Altagracia', 'Bus',
     'Horario de regreso de referencia pendiente de confirmación.',
     'Consultar tarifa', 6)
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
    ('balgue-moyogalpa', 'Balgüe → Moyogalpa', 'Balgüe', 'Moyogalpa', 'Bus',
     'Horario de regreso de referencia pendiente de confirmación.',
     'Consultar tarifa', 4),
    ('balgue-altagracia', 'Balgüe → Altagracia', 'Balgüe', 'Altagracia', 'Bus',
     'Horario de regreso de referencia pendiente de confirmación. Las salidas de 5:30 a. m. y 1:30 p. m. continúan hacia Moyogalpa.',
     'C$ 22', 5),
    ('merida-altagracia', 'Mérida → Altagracia', 'Mérida', 'Altagracia', 'Bus',
     'Horario de regreso de referencia pendiente de confirmación.',
     'Consultar tarifa', 6)
)
insert into public.land_transport_routes
  (name, slug, origin, destination, transport_type, notes, fare_text, active, sort_order)
select d.name, d.slug, d.origin, d.destination, d.transport_type, d.notes, d.fare_text, true, d.sort_order
from desired d
where not exists (
  select 1 from public.land_transport_routes r where r.slug = d.slug
);

with route_times(slug, departure_time, sort_order) as (
  values
    ('balgue-moyogalpa', '05:30'::time, 1),
    ('balgue-moyogalpa', '13:30'::time, 2),
    ('balgue-altagracia', '05:30'::time, 1),
    ('balgue-altagracia', '08:00'::time, 2),
    ('balgue-altagracia', '11:00'::time, 3),
    ('balgue-altagracia', '13:30'::time, 4),
    ('balgue-altagracia', '14:00'::time, 5),
    ('balgue-altagracia', '16:30'::time, 6),
    ('merida-altagracia', '12:00'::time, 1)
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