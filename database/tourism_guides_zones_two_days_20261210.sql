begin;
-- Publish two substantive tourism guides with reviewed ES/EN/DE editorial text.

-- Time-sensitive departures, prices and conditions are deliberately excluded.

insert into public.travel_guides(title,slug,type,description,body,active,sort_order)
 values('Dónde alojarse en Ometepe: cómo elegir la mejor zona','donde-alojarse-en-ometepe-zonas','itinerario','Una guía para comparar Moyogalpa, Altagracia, Santo Domingo, Balgüe y Mérida según tu llegada, intereses y transporte.','## Dónde alojarse en Ometepe: elige según tu ruta

La isla de Ometepe ofrece hospedajes en pueblos, playas, zonas rurales y lugares rodeados de naturaleza. No existe una zona ideal para todas las personas. La elección depende de cómo llegas, cuánto tiempo estarás, qué actividades quieres hacer y cómo piensas desplazarte.

## Moyogalpa: una base práctica al llegar

Moyogalpa es uno de los principales puntos de entrada a Ometepe desde San Jorge. Puede ser una opción práctica si necesitas coordinar transporte después del desembarque, estás organizando una estancia corta o prefieres comenzar cerca del puerto. Antes de reservar, revisa la dirección exacta: no todos los alojamientos anunciados como Moyogalpa están junto al muelle.

## Altagracia: ambiente local y acceso a distintos recorridos

Altagracia es una localidad importante de Ometepe y un punto de referencia para conocer comercios, gastronomía y parte de la historia de la isla. Puede convenir a quienes desean combinar una estancia en un pueblo con visitas a distintos destinos. Comprueba la distancia entre el hospedaje y las actividades que te interesan.

## Santo Domingo: playa y paisajes del lago

La zona de playa Santo Domingo atrae a quienes buscan pasar tiempo junto al lago y disfrutar de un ambiente más natural. La cercanía a una playa no garantiza condiciones adecuadas para nadar todos los días: pregunta localmente por el oleaje, el clima y las recomendaciones de seguridad.

## Balgüe y Mérida: experiencias rurales y naturaleza

Balgüe y Mérida pueden interesar a viajeros que prefieren hospedajes rurales, un ritmo tranquilo y actividades de naturaleza. La accesibilidad de algunas carreteras y caminos cambia según la ruta y las condiciones. Consulta de antemano cómo llegar con equipaje y qué opciones de transporte existen desde los puertos.

## Preguntas importantes antes de reservar

- ¿A qué puerto llega tu barco: Moyogalpa o San José del Sur?
- ¿Qué distancia hay entre el hospedaje, el puerto y tus actividades?
- ¿Necesitarás taxi, bus, vehículo alquilado o traslado del alojamiento?
- ¿Cuáles son los horarios de entrada y salida?
- ¿Hay acceso estable a agua, electricidad e internet según tus necesidades?
- ¿Cuál es el precio final, la política de cancelación y cómo se confirma la reserva?

## Cómo comparar alojamientos en Ometepe Travel

Usa la sección de alojamientos para revisar la ubicación de cada establecimiento, las comodidades y sus opciones de contacto. Cuando selecciones una opción, envía las fechas, número de huéspedes y cualquier necesidad especial. La disponibilidad y el precio final deben ser confirmados por el hospedaje.

## Información y vigencia

Guía editorial revisada el 10 de diciembre de 2026 a partir de la ubicación de las localidades, la información general de turismo de Ometepe y las conexiones lacustres desde San Jorge. No sustituye la confirmación de rutas, condiciones de acceso o servicios con proveedores locales.',true,10)
 on conflict(slug) do update set title=excluded.title,type=excluded.type,
 description=excluded.description,body=excluded.body,active=true,updated_at=now();

insert into public.content_translations(entity_type,entity_id,lang,title,description,body,active,reviewed_at)
 select 'travel_guides',id,'en','Where to stay on Ometepe Island: a guide to the different areas','Compare Moyogalpa, Altagracia, Santo Domingo, Balgüe and Mérida for accommodation, arrival logistics and activities.','## Where to stay on Ometepe Island

Ometepe offers places to stay in towns, by the lake and in rural areas surrounded by nature. No single area is best for every visitor. Your choice depends on how you arrive, how long you will stay, what you want to experience and how you plan to get around.

## Moyogalpa: convenient for arrivals

Moyogalpa is one of the main arrival points from San Jorge. Staying in this area can be convenient for arranging onward transport or starting a short trip near the port. Check the exact accommodation address, as not every place described as being in Moyogalpa is next to the dock.

## Altagracia: local town life and access to different routes

Altagracia is an important Ometepe town with local businesses, food and cultural points of interest. It may appeal to visitors who want a town-based stay while exploring different parts of the island. Check the actual distance between your lodging and your planned activities.

## Santo Domingo: beach and lake scenery

The Santo Domingo beach area is attractive to travellers who want time near the lake and a more natural setting. Being next to a beach does not mean swimming is safe every day. Ask locally about waves, weather and current safety advice.

## Balgüe and Mérida: nature and rural stays

Balgüe and Mérida may suit visitors interested in rural accommodation, nature and a slower pace. Road and track conditions vary by route. Ask how to reach your accommodation with luggage and what transfers are available from the arrival ports.

## Questions to ask before booking

- Does your boat arrive in Moyogalpa or San José del Sur?
- How far are your accommodation, arrival port and planned activities apart?
- Will you need a taxi, bus, rental vehicle or a transfer from your host?
- What are the check-in and check-out arrangements?
- Do water, electricity and internet services meet your specific needs?
- What is the final cost and cancellation policy, and how is the booking confirmed?

## Comparing places to stay on Ometepe Travel

Use the accommodation listings to review each property location, facilities and contact options. When enquiring, share your travel dates, number of guests and any special requirements. Each host must confirm availability and the final price.

## Review and limitations

Editorial guidance reviewed on 10 December 2026 using general tourism information about Ometepe, its towns and boat connections from San Jorge. Confirm transport conditions, accessibility and available services with local providers.',true,now()
 from public.travel_guides where slug='donde-alojarse-en-ometepe-zonas'
 on conflict(entity_type,entity_id,lang) do update set title=excluded.title,description=excluded.description,
 body=excluded.body,active=true,reviewed_at=excluded.reviewed_at;

insert into public.content_translations(entity_type,entity_id,lang,title,description,body,active,reviewed_at)
 select 'travel_guides',id,'de','Wo übernachten auf Ometepe? Die Regionen im Vergleich','Vergleiche Moyogalpa, Altagracia, Santo Domingo, Balgüe und Mérida für Unterkünfte, Anreise und Ausflüge.','## Wo übernachten auf der Insel Ometepe?

Auf Ometepe gibt es Unterkünfte in Städten, am See und in ländlichen Gegenden. Eine einzelne beste Gegend gibt es nicht. Die Wahl hängt von deiner Anreise, der Aufenthaltsdauer, deinen geplanten Aktivitäten und deinem Verkehrsmittel ab.

## Moyogalpa: praktisch für die Ankunft

Moyogalpa ist einer der wichtigsten Ankunftshäfen für Verbindungen ab San Jorge. Eine Unterkunft in diesem Bereich kann für die Weiterfahrt oder einen kurzen Aufenthalt praktisch sein. Prüfe jedoch die genaue Adresse: Nicht jede Unterkunft mit Ortsangabe Moyogalpa liegt direkt am Anleger.

## Altagracia: lokales Leben und verschiedene Ausflugsziele

Altagracia ist ein wichtiger Ort auf Ometepe mit Geschäften, lokaler Küche und kulturellen Angeboten. Er eignet sich für Reisende, die in einem Ort wohnen und mehrere Teile der Insel erkunden möchten. Prüfe die Entfernung zu deinen geplanten Aktivitäten.

## Santo Domingo: Strand und Seelandschaft

Der Strandbereich von Santo Domingo ist für Gäste interessant, die Zeit am See und in der Natur verbringen möchten. Die Nähe zum Strand bedeutet nicht, dass das Baden an jedem Tag sicher ist. Erkundige dich vor Ort nach Wetter, Wellen und Sicherheitshinweisen.

## Balgüe und Mérida: ländliche Ruhe und Natur

Balgüe und Mérida bieten Möglichkeiten für ländliche Unterkünfte und Naturerlebnisse. Der Zustand von Straßen und Wegen kann je nach Strecke variieren. Frage nach der Anreise mit Gepäck und möglichen Transfers vom Hafen.

## Wichtige Fragen vor der Buchung

- Kommt dein Schiff in Moyogalpa oder San José del Sur an?
- Wie groß sind die Entfernungen zwischen Hafen, Unterkunft und Ausflugszielen?
- Benötigst du Taxi, Bus, Mietfahrzeug oder einen Transfer der Unterkunft?
- Welche Check-in- und Check-out-Zeiten gelten?
- Entsprechen Wasser-, Strom- und Internetversorgung deinen Anforderungen?
- Wie hoch ist der Endpreis und wie lauten Buchungs- und Stornierungsbedingungen?

## Unterkünfte mit Ometepe Travel vergleichen

In der Unterkunftsübersicht kannst du Lage, Ausstattung und Kontaktmöglichkeiten vergleichen. Teile bei deiner Anfrage deine Daten, die Anzahl der Gäste und besondere Bedürfnisse mit. Verfügbarkeit und Endpreis werden von der Unterkunft bestätigt.

## Überprüfung und Hinweise

Redaktionell überprüft am 10. Dezember 2026 anhand allgemeiner Tourismusinformationen zu Ometepe, seinen Orten und den Schiffsverbindungen ab San Jorge. Bestätige Verkehrsbedingungen, Erreichbarkeit und Leistungen bei lokalen Anbietern.',true,now()
 from public.travel_guides where slug='donde-alojarse-en-ometepe-zonas'
 on conflict(entity_type,entity_id,lang) do update set title=excluded.title,description=excluded.description,
 body=excluded.body,active=true,reviewed_at=excluded.reviewed_at;

insert into public.travel_guides(title,slug,type,description,body,active,sort_order)
 values('Ometepe en dos días: itinerario flexible para tu primera visita','ometepe-en-dos-dias-itinerario-flexible','itinerario','Planifica dos días en Ometepe con tiempo para llegar, conocer paisajes y cultura y regresar sin conexiones demasiado ajustadas.','## Ometepe en dos días: un recorrido sin prisas

Dos días permiten conocer algunos lugares de Ometepe, pero no toda la isla. Este itinerario es una propuesta flexible: adáptalo al puerto de llegada, la ubicación de tu alojamiento, el clima y las condiciones de transporte. Las rutas, horarios y disponibilidad deben confirmarse antes de salir.

## Día 1: llegada y primeros paisajes

Si llegas desde San Jorge, confirma si desembarcarás en Moyogalpa o San José del Sur. Una vez en Ometepe, organiza el traslado a tu hospedaje y deja tiempo para instalarte. No planees una actividad larga justo después de una travesía con horario incierto.

Por la tarde puedes explorar una playa o un mirador accesible desde tu zona, caminar por el pueblo donde te alojas o conocer una propuesta gastronómica local. Elige una actividad cercana para evitar pasar el resto del día trasladándote.

## Día 2: naturaleza, historia o experiencia guiada

Dedica la mañana a una sola actividad principal: una visita cultural, un recorrido de naturaleza o una experiencia coordinada con un guía local. Si deseas hacer senderismo, consulta el estado del recorrido, la dificultad, el clima, el equipo necesario y la necesidad de guía antes de reservar.

Reserva tiempo para comer y volver al puerto. Si tienes que regresar el mismo día a Managua u otro destino, confirma previamente el barco y el transporte terrestre de conexión.

## Qué no conviene combinar en un viaje corto

- Varias actividades alejadas entre sí el mismo día.
- Un ascenso exigente a un volcán sin preparación, guía ni margen suficiente.
- La última salida de barco con un traslado terrestre demasiado ajustado.
- Recorridos por caminos desconocidos al anochecer sin verificar su estado.

## Cómo elegir alojamiento para dos días

Escoge un lugar cercano al puerto por el que llegas o a la actividad principal que hayas decidido realizar. En una visita breve, reducir traslados puede ser más valioso que intentar recorrer muchas zonas. Revisa la ubicación exacta antes de reservar.

## Lista rápida antes de viajar

- Confirmar la ruta del barco y su puerto de destino.
- Consultar el estado del servicio lacustre y el clima.
- Coordinar el traslado desde el muelle.
- Consultar disponibilidad del alojamiento y hora de entrada.
- Reservar actividades o guía cuando sean necesarios.
- Confirmar la ruta y el margen de regreso.

## Recuerda

Ometepe es una isla de volcanes, comunidades y paisajes diversos. Un viaje satisfactorio no depende de visitar tantos lugares como sea posible, sino de elegir experiencias adecuadas a tu tiempo y condiciones. Este texto es orientativo y fue revisado el 10 de diciembre de 2026; no garantiza salidas, precios ni servicios.',true,10)
 on conflict(slug) do update set title=excluded.title,type=excluded.type,
 description=excluded.description,body=excluded.body,active=true,updated_at=now();

insert into public.content_translations(entity_type,entity_id,lang,title,description,body,active,reviewed_at)
 select 'travel_guides',id,'en','Two days on Ometepe Island: a flexible first-time itinerary','Plan two days on Ometepe with enough time for your ferry, local scenery, cultural activities and onward travel.','## Two days on Ometepe: a flexible plan

Two days are enough to experience a few places on Ometepe, but not the whole island. Adapt this itinerary to your arrival port, accommodation, weather and local transport. Confirm routes, schedules and availability before you leave.

## Day 1: arrival and local scenery

When travelling from San Jorge, check whether your boat arrives in Moyogalpa or San José del Sur. After landing, arrange transport to your accommodation and allow time to settle in. Avoid scheduling a long activity immediately after a crossing with uncertain timing.

In the afternoon, explore a nearby beach or viewpoint, walk around the town where you are staying or enjoy local food. Choosing an activity close to your accommodation can save considerable travel time.

## Day 2: nature, heritage or a guided activity

Choose one main morning activity: a cultural visit, a nature experience or an excursion arranged with a local guide. If you are considering a hike, check trail conditions, difficulty, the weather, required equipment and whether a guide is needed.

Allow enough time for lunch and the return journey to the port. If you are travelling back to Managua or another destination on the same day, verify the boat and connecting road transport in advance.

## What not to squeeze into a short visit

- Several activities that are far apart on the same day.
- A difficult volcano ascent without preparation, a guide or enough time.
- A last boat connection with an overly tight road transfer.
- Unknown roads after dark without checking their condition.

## Choosing accommodation for a short stay

Consider staying near your arrival port or the activity you most want to do. For a two-day visit, reducing transfers may be more useful than attempting to cover many different areas. Confirm the property''s exact location before booking.

## Before leaving

- Verify the boat route and destination port.
- Check operating conditions and the weather.
- Arrange transport from the dock.
- Confirm accommodation availability and check-in arrangements.
- Reserve guided activities if necessary.
- Plan and confirm your return connections.

## Final note

Ometepe combines volcanoes, communities and varied landscapes. A good visit is not about seeing as many places as possible but choosing activities that fit your time and conditions. This itinerary is indicative and was reviewed on 10 December 2026; it does not guarantee departures, prices or services.',true,now()
 from public.travel_guides where slug='ometepe-en-dos-dias-itinerario-flexible'
 on conflict(entity_type,entity_id,lang) do update set title=excluded.title,description=excluded.description,
 body=excluded.body,active=true,reviewed_at=excluded.reviewed_at;

insert into public.content_translations(entity_type,entity_id,lang,title,description,body,active,reviewed_at)
 select 'travel_guides',id,'de','Zwei Tage auf Ometepe: flexibler Reiseplan für den ersten Besuch','Plane zwei Tage auf Ometepe mit genügend Zeit für die Fähre, Natur, Kultur und die Weiterreise.','## Zwei Tage auf Ometepe: ein flexibler Reiseplan

Zwei Tage reichen aus, um einige Orte auf Ometepe zu entdecken, aber nicht die gesamte Insel. Passe die Vorschläge an deinen Ankunftshafen, deine Unterkunft, das Wetter und die Verkehrsmöglichkeiten an. Bestätige Fahrpläne und Verfügbarkeit vor der Abreise.

## Tag 1: Ankunft und erste Eindrücke

Bei der Überfahrt ab San Jorge solltest du prüfen, ob dein Schiff in Moyogalpa oder San José del Sur ankommt. Organisiere anschließend den Transfer zur Unterkunft und plane Zeit zum Einchecken ein. Vermeide lange Ausflüge direkt nach einer Verbindung mit unsicherer Ankunftszeit.

Am Nachmittag kannst du einen nahe gelegenen Strand oder Aussichtspunkt besuchen, durch den Ort deiner Unterkunft spazieren oder lokale Küche entdecken. Eine Aktivität in der Nähe erspart lange Fahrten.

## Tag 2: Natur, Kultur oder geführtes Erlebnis

Wähle für den Vormittag eine Hauptaktivität: einen kulturellen Besuch, einen Naturausflug oder eine mit einem lokalen Guide organisierte Tour. Bei Wanderungen solltest du Wegzustand, Schwierigkeit, Wetter, Ausrüstung und gegebenenfalls eine Führung im Voraus prüfen.

Plane genügend Zeit für eine Mahlzeit und die Rückfahrt zum Hafen ein. Wenn du noch am selben Tag nach Managua oder an einen anderen Ort weiterreist, bestätige vorher die Schiffsverbindung und den anschließenden Landverkehr.

## Was du in zwei Tagen vermeiden solltest

- Mehrere weit voneinander entfernte Aktivitäten am selben Tag.
- Schwierige Vulkanwanderungen ohne Vorbereitung, Guide und Zeitpuffer.
- Die letzte Bootsverbindung mit einem zu knapp geplanten Landtransfer.
- Unbekannte Straßen nach Einbruch der Dunkelheit ohne Prüfung der Bedingungen.

## Unterkunft für einen kurzen Aufenthalt wählen

Eine Unterkunft in der Nähe des Ankunftshafens oder deiner wichtigsten Aktivität kann sinnvoll sein. Bei einem zweitägigen Besuch ist es oft besser, Transfers zu reduzieren, statt möglichst viele Orte zu besuchen. Prüfe die genaue Lage vor der Buchung.

## Checkliste vor der Reise

- Schiffsroute und Ankunftshafen bestätigen.
- Wetter und aktuelle Betriebsbedingungen prüfen.
- Transfer vom Anleger organisieren.
- Verfügbarkeit und Check-in der Unterkunft klären.
- Geführte Aktivitäten bei Bedarf reservieren.
- Die Rückreise und Umsteigezeiten planen.

## Hinweis

Ometepe verbindet Vulkane, Gemeinden und abwechslungsreiche Landschaften. Ein gelungener Besuch bedeutet nicht, möglichst viele Orte zu sehen, sondern passende Erlebnisse auszuwählen. Dieser Vorschlag wurde am 10. Dezember 2026 überprüft und garantiert keine Abfahrten, Preise oder Leistungen.',true,now()
 from public.travel_guides where slug='ometepe-en-dos-dias-itinerario-flexible'
 on conflict(entity_type,entity_id,lang) do update set title=excluded.title,description=excluded.description,
 body=excluded.body,active=true,reviewed_at=excluded.reviewed_at;
commit;
