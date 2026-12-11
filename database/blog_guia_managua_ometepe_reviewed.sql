-- Reviewed travel guide expansion, preserving the existing blog slug and canonical URL.
update public.blog_posts
set content_html='<h2>Cómo llegar a Ometepe desde Managua: la ruta en breve</h2>
<p>Para llegar por tierra y agua a la Isla de Ometepe normalmente debes viajar desde Managua hacia Rivas o San Jorge, trasladarte al muelle de San Jorge y tomar una embarcación hacia la isla. Las principales llegadas son Moyogalpa y San José del Sur. Antes de comprar pasajes o coordinar traslados, confirma los horarios y el puerto de llegada con cada operador.</p>
<h2>1. Viaja desde Managua hacia Rivas o San Jorge</h2>
<p>Consulta las salidas en la terminal de buses del Mercado Roberto Huembes, en Managua. Dependiendo del servicio disponible, podrás dirigirte hacia Rivas o conectar directamente con San Jorge. Verifica la terminal, las paradas, la duración aproximada y el costo antes de salir: estos datos pueden cambiar.</p>
<h2>2. Conecta con el puerto de San Jorge</h2>
<p>Si tu transporte termina en Rivas, organiza el tramo hasta el muelle de San Jorge mediante una conexión local o taxi. Confirma dónde te deja el bus y calcula un margen para el traslado y el embarque. No conviene planear una conexión ajustada con la última salida del día.</p>
<h2>3. Elige el puerto correcto en Ometepe</h2>
<p>Desde San Jorge existen conexiones lacustres hacia Moyogalpa y San José del Sur. Son puntos de llegada diferentes. Antes de abordar, revisa dónde se encuentra tu hospedaje y confirma con el operador el destino del barco. No asumas que todas las embarcaciones llegan al mismo puerto.</p>
<h2>4. Confirma el transporte desde el muelle a tu alojamiento</h2>
<p>Una vez en Ometepe, podrías necesitar otro traslado hasta tu hotel, cabaña o actividad. Pregunta con anticipación al hospedaje qué punto de llegada recomienda y qué opciones existen para continuar. Los tiempos dentro de la isla dependen de la ruta y del medio de transporte.</p>
<h2>Qué comprobar antes de viajar</h2>
<ul>
<li>Ruta del bus desde Managua y punto exacto donde termina.</li>
<li>Horario del barco, puerto de destino y hora recomendada de presentación en el muelle.</li>
<li>Precio vigente del pasaje y medios de pago disponibles.</li>
<li>Condiciones de viaje si llevas moto, carro, bicicleta o equipaje voluminoso.</li>
<li>Estado operativo de la ruta lacustre y posibles cambios por el clima.</li>
<li>Transporte hasta el hospedaje y margen para el regreso.</li>
</ul>
<h2>¿Puedo llevar un vehículo a la isla?</h2>
<p>Algunas embarcaciones admiten vehículos, pero las condiciones, espacios y procedimientos no son iguales en todos los servicios. Consulta directamente con el operador antes de viajar y no asumas disponibilidad para tu fecha.</p>
<h2>¿Qué pasa si cambian las condiciones del lago?</h2>
<p>Los horarios publicados son referencias de planificación y el servicio puede modificarse o suspenderse por condiciones operativas o meteorológicas. Para tomar decisiones inmediatas, confirma el estado con la empresa que realiza la travesía.</p>
<h2>Organiza también el regreso</h2>
<p>Antes de salir de Managua, revisa cómo volverás desde Ometepe a San Jorge y cómo conectarás desde allí con Rivas o Managua. Deja suficiente margen entre la llegada del barco y el próximo transporte terrestre. Puedes consultar las rutas publicadas en <a href="/horario-barcos">horarios de barcos</a> y <a href="/transporte-terrestre">transporte terrestre</a> de Ometepe Travel.</p>
<h2>Fuentes y fecha de revisión</h2>
<p>Contenido revisado el 10 de diciembre de 2026, a partir de la descripción de las conexiones lacustres publicada por la <a href="https://www.eaai.com.ni/ometepe/">Empresa Administradora de Aeropuertos de Nicaragua</a> y de la información orientativa de rutas en <a href="https://nicabuses.com/guias/ometepe">NicaBuses</a>. Las páginas consultadas no sustituyen una confirmación operativa del día del viaje.</p>',
excerpt='Cómo llegar a Ometepe desde Managua: buses a Rivas o San Jorge, conexión al muelle, llegada en barco y consejos para organizar el regreso.',
author_name='Equipo Ometepe Travel'
where id='0c1c80f3-1f0e-42fa-b171-5a1c0b3d56f2' and status='published';

update public.content_translations set
 body=case lang when 'en' then '## How to get from Managua to Ometepe Island
Most overland journeys involve travelling from Managua towards Rivas or San Jorge, reaching the San Jorge port and then taking a boat to Ometepe. The main island arrival ports are Moyogalpa and San José del Sur. Always confirm connections and the destination port before travelling.

## 1. Travel from Managua towards Rivas or San Jorge
Ask about services at the Roberto Huembes market bus terminal in Managua. Depending on the operator and available service, you may reach Rivas first or continue towards San Jorge. Confirm the departure point, route, stops, approximate journey time and fare locally.

## 2. Reach the San Jorge dock
If your bus ends in Rivas, continue to the San Jorge pier using a local connection or taxi. Check where the bus drops you off and leave enough time to travel to the pier and board your boat. Avoid planning a tight connection with the last departure of the day.

## 3. Choose the correct arrival port
Boats from San Jorge serve Ometepe ports such as Moyogalpa and San José del Sur. These are different arrival points. Check the location of your accommodation and confirm the boat’s destination with the operator before boarding.

## 4. Arrange your onward journey on Ometepe
After disembarking, you may need another transfer to your accommodation or activity. Ask your host which arrival port is most convenient and confirm your onward transport options. Travel times across the island depend on the route and transport type.

## Before departure: a useful checklist
- Verify the bus route and drop-off point from Managua.
- Confirm the boat departure, arrival port and recommended check-in time.
- Ask for the current fare and accepted payment methods.
- Check conditions if travelling with a car, motorbike, bicycle or bulky luggage.
- Check operational updates and possible weather disruptions.
- Plan your transfer to the accommodation and your return journey.

## Can I take a vehicle on the boat?
Some boats accept vehicles, but capacity and procedures vary. Confirm the conditions with the operator for your intended date instead of assuming space is available.

## Can lake conditions affect departure times?
Yes. Published schedules are planning references: sailings can change or be suspended because of operational or weather conditions. Verify current conditions directly with your ferry operator.

## Plan your return
Check the boat back to San Jorge and the onward land connection towards Rivas or Managua. Allow time between the boat arrival and the next bus. See Ometepe Travel’s ferry schedules and ground transport pages for published route information.

## Sources and review date
Reviewed 10 December 2026 using the Nicaragua Airports Authority’s overview of Ometepe’s lake connections and indicative bus and boat routes from NicaBuses. These sources do not replace same-day confirmation from operators.' when 'de' then '## Von Managua zur Insel Ometepe
Für die Anreise auf dem Land- und Wasserweg fährst du in der Regel von Managua in Richtung Rivas oder San Jorge, erreichst den Hafen von San Jorge und nimmst ein Schiff nach Ometepe. Die wichtigsten Ankunftshäfen sind Moyogalpa und San José del Sur. Bestätige die Verbindungen und den Ankunftshafen vor Reisebeginn.

## 1. Von Managua nach Rivas oder San Jorge
Informiere dich am Busterminal des Mercado Roberto Huembes in Managua über verfügbare Verbindungen. Je nach Anbieter führt die Fahrt zunächst nach Rivas oder weiter nach San Jorge. Bestätige Abfahrtsort, Strecke, Haltestellen, ungefähre Fahrzeit und Preis direkt vor Ort.

## 2. Weiter zum Hafen von San Jorge
Wenn dein Bus in Rivas endet, fährst du mit einem lokalen Anschluss oder Taxi zum Anleger von San Jorge. Erkundige dich nach dem Ausstiegspunkt und plane genügend Zeit für den Transfer und das Einsteigen ein. Vermeide knappe Umsteigezeiten vor der letzten Verbindung des Tages.

## 3. Den richtigen Hafen auf Ometepe wählen
Von San Jorge bestehen Bootsverbindungen zu Häfen wie Moyogalpa und San José del Sur. Das sind unterschiedliche Ankunftsorte. Prüfe die Lage deiner Unterkunft und bestätige das Ziel des Schiffs beim Betreiber, bevor du einsteigst.

## 4. Weiterfahrt auf der Insel organisieren
Nach der Ankunft benötigst du möglicherweise einen weiteren Transfer zur Unterkunft oder Aktivität. Frage deine Unterkunft, welcher Hafen am günstigsten liegt und welche Transportmöglichkeiten es gibt. Die Fahrzeit auf Ometepe hängt von Strecke und Verkehrsmittel ab.

## Checkliste vor der Abreise
- Überprüfe die Busverbindung und den Ausstiegspunkt ab Managua.
- Bestätige Abfahrtszeit, Zielhafen und empfohlene Ankunftszeit am Anleger.
- Erkundige dich nach aktuellem Fahrpreis und Zahlungsmöglichkeiten.
- Kläre Bedingungen für Autos, Motorräder, Fahrräder und großes Gepäck.
- Prüfe Betriebsinformationen und mögliche wetterbedingte Änderungen.
- Plane den Transfer zur Unterkunft und deine Rückreise.

## Kann ich ein Fahrzeug mitnehmen?
Einige Schiffe transportieren Fahrzeuge, doch Kapazitäten und Abläufe unterscheiden sich. Frage den Betreiber direkt nach den Bedingungen für deinen Reisetag.

## Können die Bedingungen auf dem See den Fahrplan beeinflussen?
Ja. Veröffentlichte Fahrpläne dienen zur Orientierung. Fahrten können aus betrieblichen oder wetterbedingten Gründen geändert oder ausgesetzt werden. Bestätige den aktuellen Status beim Betreiber.

## Plane auch die Rückreise
Prüfe die Rückfahrt nach San Jorge und die anschließende Verbindung Richtung Rivas oder Managua. Plane genügend Zeit für den Umstieg ein. Die Seiten zu Fährverbindungen und Landverkehr von Ometepe Travel helfen bei der Orientierung.

## Quellen und Aktualisierung
Überprüft am 10. Dezember 2026 anhand der Informationen der nicaraguanischen Flughafenbehörde zu den Verbindungen nach Ometepe und der unverbindlichen Routenübersicht von NicaBuses. Für den Reisetag ist immer eine Bestätigung durch die Betreiber erforderlich.' else body end,
 description=case lang when 'en' then 'Travel from Managua to Ometepe: road connections towards Rivas or San Jorge, boats to Moyogalpa or San José del Sur, and planning advice.' when 'de' then 'Von Managua nach Ometepe: Busverbindungen Richtung Rivas oder San Jorge, Schiffe nach Moyogalpa oder San José del Sur und praktische Reisetipps.' else description end,
 reviewed_at=now()
where entity_type='blog_posts' and entity_id='0c1c80f3-1f0e-42fa-b171-5a1c0b3d56f2' and lang in ('en','de') and active=true;
