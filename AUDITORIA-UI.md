# Centro de Operaciones · Auditoría de interfaz

## Alcance

La base revisada (f064fe9) contiene 45 páginas, 20 componentes compartidos, la pantalla de autenticación y dos archivos JSX de entrada. Varias páginas se apoyan en la misma tabla y el mismo editor. Las rutas que solo redirigen no se cuentan como vistas independientes.

| Área | Superficies incluidas |
| --- | --- |
| Inicio y finanzas | Indicadores, accesos rápidos, filtros por alojamiento, comisiones, cobros y movimientos |
| Alianzas y solicitudes | Filtros, tabla y detalle de alianzas, tablero por etapas |
| Reservaciones, alojamientos y experiencias | Listados, formularios, campos, fotos, comodidades y pestañas |
| Movilidad | Embarcaciones, rutas y horarios, transporte terrestre y motos |
| Marketing y contenido | Anuncios, campañas, boletines, blog, destinos, eventos, páginas y medios |
| Estadísticas y configuración | Embudo, eventos, auditoría, perfiles, ajustes y automatizaciones |
| Anfitriones y acceso | Selector de alojamiento, borradores, ficha, habitaciones, actividad, cuenta, inicio de sesión y recuperación |

## Hallazgos y correcciones

| Hallazgo | Corrección |
| --- | --- |
| El margen dependía de que el hijo directo del panel fuera un párrafo, un formulario o una sección. Las cuadrículas y los contenedores personalizados quedaban sin espacio. | El panel aporta su propio espacio interior. Las tablas compartidas usan una variante de borde a borde con espaciado propio de cabecera y celdas. |
| Los botones acumulaban márgenes de hermano y separación del grupo. | Las barras de acciones y pies de formulario controlan la separación y permiten el salto de línea. |
| El formulario de alojamiento integrado heredaba el límite de alto del cuerpo de un modal y su presentación móvil a pantalla completa. | Las reglas de pantalla completa se aplican a los diálogos superpuestos. La ficha integrada crece dentro de la página. |
| El panel del anfitrión presentaba consecutivamente borradores, selector y navegación sin un contenedor que los separase. | Un contenedor común organiza las secciones y el selector agrupa su etiqueta, control y estado. |
| El acceso y la cabecera de inicio conservaban degradados ajenos a Origen. | Ambas superficies usan los verdes de la marca. Se centralizaron las familias tipográficas y los tamaños de texto recurrentes. |
| La sombra de la barra móvil cerrada alcanzaba el contenido y sus enlaces quedaban disponibles para el foco. | La barra se oculta también con visibilidad y vuelve a mostrarse al abrir el menú. |

## Mantenimiento

El punto de entrada sigue siendo `src/index.css`. Los cinco archivos de `src/styles/` se cargan en el orden de esta tabla.

| Archivo | Responsabilidad |
| --- | --- |
| tokens.css | Paleta Origen, tipografías Bricolage Grotesque y Manrope, escala de 8, 12, 16, 24 y 32 px |
| layout.css | Estructura, ancho del contenido, navegación y separación entre secciones |
| components.css | Superficies, botones, campos, tablas, alertas y diálogos compartidos |
| modules.css | Tablero de solicitudes, estadísticas, propietarios, habitaciones, movilidad y acceso |
| responsive.css | Cambios por ancho de pantalla y preferencias de movimiento |

## Verificación

Se ejecutaron las 11 pruebas del repositorio y una compilación de producción. En Chromium se recorrieron 37 rutas administrativas con anchos de 360, 768 y 1440 px. También se abrieron el detalle de alianza y los formularios de habitaciones, experiencias, reservaciones y anuncios. En el panel de anfitriones se recorrieron información, habitaciones, actividad y creación de borrador. Se abrió la recuperación desde el inicio de sesión.

Las comprobaciones de ancho del documento no detectaron desbordamiento horizontal de página ni excepciones de JavaScript en esos recorridos. Las tablas conservan desplazamiento interior cuando lo necesitan. Las respuestas de Supabase fueron locales y simuladas, con numerosos listados vacíos. La revisión no cubre transacciones reales, entrega de códigos, fotografías de producción, fuentes descargadas ni todas las combinaciones de permisos y datos.
