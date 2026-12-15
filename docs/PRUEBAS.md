# Informe de verificación de Tacna GO

## Verificación full stack del 11 de diciembre de 2026

El entorno integrado utilizó Chrome, Vite, Uvicorn y la copia PostgreSQL de QA restaurada de Supabase. La API de la suite de navegador se inició en loopback con un identificador aleatorio de ejecución que el cliente verificó antes de registrarse. Las operaciones de escritura se realizaron con identidades nuevas de QA.

| Verificación ejecutada | Resultado observado |
|---|---|
| `npm run build` | Correcto. Vite transformó 2001 módulos. |
| `npm run lint` | Correcto. |
| `npm test` | 8 pruebas aprobadas de cliente HTTP y dominio mock. |
| `python -m pytest` | 2 pruebas integrales aprobadas, sin omisiones, con 11 avisos de dependencias o compatibilidad. Cubren múltiples operaciones HTTP sobre PostgreSQL. |
| `npm run test:ui:api` | Chrome completó el recorrido real con autor, visitante y administrador. Inicio se comprobó a 320, 390, 768 y 1280 px. |
| `npm run test:ui` | Chrome aprobó la regresión mock en un build temporal. La cabecera y el feed se probaron en siete anchos. El desfase máximo medido entre punto y polilínea fue de 0,52 px. |

### Operaciones acreditadas en la copia

- **Identidad y permisos.** Registro, login, validación tras recarga, logout con revocación, rechazo de una operación administrativa desde una cuenta normal y rechazo de edición o borrado de una ruta ajena.
- **Rutas y mapas.** Carga de las rutas restauradas, selección de POI, creación, verificación directa de propietario y título en PostgreSQL, lectura tras recarga, edición y eliminación del registro propio. La prueba de API compara las coordenadas GeoJSON con los puntos enviados. Chrome comprobó los marcadores.
- **Fotos.** La API aceptó imágenes PNG, JPEG y WebP y sirvió JPEG decodificable con las dimensiones esperadas. Rechazó archivos inválidos, de más de 5 MB, una lista de cinco fotos y el intento de asociar fotos de otra cuenta. Se comprobó el orden tras editar y el 404 para borradores, fotos retiradas y rutas eliminadas. Chrome verificó que la imagen cargada tenía píxeles tanto en la publicación de Inicio como en el detalle.
- **Comunidad, biblioteca e historial.** Se probó la relación entre dos cuentas, incluida la idempotencia del seguimiento. Chrome abrió el perfil publicado, filtró seguidores y seguidos, guardó una ruta en una colección, recargó la vista y consultó una recorrida. La API verificó activar y quitar likes y favoritos, visibilidad pública y propiedad de colecciones.
- **Reseñas, notificaciones y moderación.** La API verificó voto único, edición, promedio, eliminación y lectura individual y masiva de alertas. Chrome probó el reporte de una reseña por un tercero, el envío de una incidencia, la aprobación del reporte y el cierre de esa incidencia desde el panel administrativo.

Dos ejecuciones intermedias de Chrome detectaron una etiqueta ambigua y un selector de seguimiento que coincidía con varias cuentas de QA. Se corrigieron la etiqueta del producto y el alcance del selector de la suite. El recorrido completo posterior terminó correctamente.

Las cuentas y datos auxiliares de QA pueden permanecer en la copia local. Las pruebas no acreditan el despliegue de FastAPI en Internet, la integración con un bucket de Supabase Storage, las políticas de acceso directo de Supabase ni la disponibilidad de producción. [Entorno e instrucciones](INTEGRACION_BACKEND_REAL.md).

## Resultados del 4 de diciembre de 2026

| Verificación | Resultado observado |
|---|---|
| npm run build | Compilación de producción completada con Vite. |
| npm run lint | Salida 0. Se incluyeron los scripts de pruebas MJS en la configuración. |
| npm test | 8/8 pruebas aprobadas, 0 fallidas y 0 omitidas. |
| npm run test:ui | Salida 0 en Chrome local. Ninguna excepción JavaScript sin capturar en las páginas del recorrido. |
| Leaflet | Distancia máxima entre el centro de un marcador y su vértice SVG de **0,52 px**, con tolerancia de 2 px. Se midió con mosaicos controlados, tras cambiar el zoom y tras recentrar en el esquema. La captura móvil final muestra los tres marcadores sobre la línea. |
| Diseño adaptable | Login, Global, Social, detalle, creación, favoritos, perfil público, Mis Rutas, Recorridas y Notificaciones sin desbordamiento horizontal en 320, 360, 390, 768 y 1280 px. Panel de administración comprobado adicionalmente a 320 px. |
| Catálogo en 4G emulada | 1658, 1660 y 1619 ms hasta la primera tarjeta. Mediana de 1658 ms. |
| Mapa en 4G emulada | 1611, 1613 y 1618 ms hasta el primer marcador. Mediana de 1613 ms. |

La prueba de moderación recorrió el envío de motivo, la revisión con otra cuenta y decisiones de aprobación y eliminación. Una incidencia nueva con descripción de prueba llegó desde el detalle hasta el estado cerrado en Administración. El control de no duplicación y la protección del dato del reportante se comprobaron además a nivel de servicio mock.

## Segunda etapa visual · Feed de Inicio y cabecera

**Resultado de esta etapa.** Build y lint finalizaron con salida 0. Las ocho pruebas de Node pasaron. La suite completa de Chrome finalizó con salida 0 y sin excepciones JavaScript sin capturar. Comprobó las iniciales de la cuenta registrada y la fotografía de la sesión después de editar el perfil. La comprobación de Leaflet midió un desfase máximo de 0,52 px. En la emulación 4G local, los tres tiempos hasta la primera publicación fueron 1642, 1622 y 1652 ms. Hasta el primer marcador fueron 1635, 1624 y 1628 ms. El entorno y los límites son los descritos en el informe anterior.

El script de Chrome ejecuta primero `tests/community-feed.mjs` en una sesión aislada y después el recorrido completo de regresión. Para generar las capturas, establecer `QA_FEED_CAPTURES=1` antes de `npm run test:ui`.

| Caso | Comprobación |
|---|---|
| Cabecera | Orden y etiquetas de campana, perfil de Aramis y salida al navegar entre Inicio, Social, Notificaciones y Recorridas. Áreas táctiles medidas en los siete anchos. |
| Alertas | Dos pendientes en el mock inicial, uno después de abrir la alerta de seguidor y ninguno tras marcar todas. El indicador desaparece y se mantiene así en Social. |
| Cuenta | El avatar enlaza al perfil en Social. La salida desde Recorridas redirige al login y elimina la sesión. |
| Fotografía y ausencia de imagen | Chrome decodifica la foto de Calana y comprueba object-fit: cover. Otras rutas muestran el esquema. Se fuerza un error de descarga y se comprueba la sustitución por el mapa. |
| Navegación accesible | Un clic físico en el centro de la foto y Enter sobre el título abren la ruta 6. Volver recupera el filtro de Calana. La tarjeta carece de enlaces o botones anidados entre sí. |
| Controles internos | Espacio activa el like. Guardar y abrir comentarios conservan la URL de Inicio. Los estados confirmados persisten al ocultar/reaparecer la tarjeta y al volver desde Recorridas. |
| Diseño adaptable | 320, 360, 390, 430, 768, 1024 y 1280 px. Las cuatro páginas conservan la cabecera, la disposición vertical de publicaciones y el ancho del viewport. Sigue disponible el control de alto contraste. |

**Capturas de la ejecución:** [Inicio móvil](capturas/comunidad/inicio-390.png), [Inicio escritorio](capturas/comunidad/inicio-1280.png), [Social](capturas/comunidad/social-390.png), [Notificaciones](capturas/comunidad/notificaciones-390.png) y [Recorridas](capturas/comunidad/recorridas-390.png).

## Cómo reproducir

Desde la raíz, ejecutar `npm test`, `npm run lint`, `npm run build` y `npm run test:ui`. La suite de navegador inicia un preview temporal de la compilación, abre Chrome con una sesión aislada y cierra ambos al terminar. Admite la variable BROWSER_PATH y, opcionalmente, QA_SCREENSHOTS=1 para capturas temporales de Login, Global, Social y Detalle. El conjunto no utiliza las cuentas de navegador ni los datos de la pestaña del usuario.

## Servicios y contrato

| Caso con Node | Verificación |
|---|---|
| Transporte REST | URL, método, serialización, cabecera Bearer y JSON de respuesta. |
| Errores HTTP | 401 y expiración única, 403, 422 de FastAPI, respuesta inválida, conexión interrumpida, base sin configurar y 204 vacío. |
| Acceso y roles | Registro válido e inválido, correo duplicado, login, contraseña incorrecta, suspensión, reactivación y rechazo administrativo. |
| CRUD y propiedad | Geometría y orden de puntos, métrica simulada, precarga de datos, edición y eliminación por propietario. Rechazo de edición y borrado ajenos. |
| Interacciones y colecciones | Calificación fuera de rango, un voto por usuario, promedio, like idempotente, biblioteca privada, visibilidad pública opcional y eliminación de referencias. |
| Comunidad y notificaciones | Seguir y dejar de seguir, receptor del aviso, marcado propio individual y marcado masivo. |
| Catálogo | Combinación de filtros, palabras sin acento, búsqueda en distintos campos y prioridad por categoría favorita. |
| Reportes y moderación | Rechazo de autorreporte, reporte repetido, edición durante revisión, motivo visible al administrador, aprobación y eliminación tras un nuevo reporte. |
| Incidencias | Rechazo de descripción vacía, asociación a la ruta, transición de abierta a en atención y cerrada, rechazo de reapertura. |

Las ocho pruebas automatizadas agrupan estas comprobaciones. Los tests del cliente HTTP utilizan respuestas controladas. La ejecución de build valida las importaciones y produce chunks separados para las páginas y el mapa.

## Cobertura funcional en navegador

La prueba usa las cuentas demo y un perfil ficticio creado en su propia sesión. Comprueba las transiciones por las pantallas y el resultado observable de las acciones. Los mosaicos se controlan durante la automatización para evitar depender de Internet y de la disponibilidad de los servidores públicos.

| Flujo | Evidencia que comprueba el script |
|---|---|
| Login y registro | Error de credenciales, creación de perfil, reingreso tras recarga, nombres de cuenta y destinos de los roles. |
| Global y detalle | Resultado por creador, retorno con filtros conservados, prioridad de preferencias, combinación de duración y estrellas y ruta ausente. |
| Mapa y publicación | Clic sobre mapa, selección de tres lugares, numeración, popup, centrado, ubicación ficticia con permiso, esquema sin red, foto, publicación, precarga, cambio de nombre y eliminación confirmada. |
| Interacciones | Guardar, valorar/comentar, dar me gusta, registrar visita y comprobar el historial mediante búsqueda por creador. |
| Social y colecciones | Edición del perfil, preferencias, seguimiento, perfil público del creador, creación, renombrado y visibilidad de colecciones, selección y retirada de rutas. |
| Alertas | Apertura del perfil desde aviso de seguidor, filtro de pendientes y contador a cero al marcar todas. |
| Administración | Acceso por rol y por URL directa, suspensión/reactivación, ocultación/eliminación de ruta, reporte y decisión sobre reseñas, atención y cierre de incidencias. |
| Responsive | Comprobación de ancho de documento frente al viewport. Revisión de capturas a 390 px. Esto cubre geometría y flujos reproducidos en Chromium. |
| Rendimiento | Tres navegaciones con caché desactivada por página, latencia 80 ms, bajada 4 Mbit/s y subida 1 Mbit/s. Tiempo desde navegación hasta primera tarjeta o primer marcador visible en preview local. |

## Límites de la entrega

Los contadores de producción, la geometría vial real, las notificaciones entre dispositivos, TLS, persistencia, OAuth y la disponibilidad se deben comprobar tras integrar y desplegar el backend. La prueba de ubicación usa una coordenada ficticia. La distancia de la demo aproxima segmentos rectos. La medición 4G local excluye el tiempo de descarga de calles remotas. El estudio de usabilidad SUS y el éxito con participantes quedan pendientes. La revisión del modo de contraste y la navegación por teclado es básica y no constituye una certificación WCAG.

## Archivos de entrega

La implementación conserva los puntos de entrada de las ocho páginas originales y los componentes de tarjeta y navegación. Se actualizaron App, main, estilos, las páginas de acceso, catálogo, edición, detalle, perfil, Mis Rutas, historial y alertas, mockData, la configuración de lint, los scripts npm, la identidad en index.html y favicon y el README. Los paquetes de mapas y de pruebas están fijados en el lockfile existente.

Se añadieron las páginas Admin, Favoritos y PublicProfile, los componentes de mapa y miniatura, editor de perfil, interacciones, reportes e incidencias, los hooks de filtros y acciones y los estilos compartidos de diseño. El árbol de services incorpora apiClient, servicios de autenticación, usuarios, rutas, reseñas, favoritos, historial, notificaciones, incidencias y administración, además de catálogo, geografía, imágenes y almacén mock. La carpeta tests contiene las suites de servicios, contrato HTTP, moderación y Chrome. El contrato, la matriz, el informe y .env.example acompañan al código.

## Presentación local · 11 de diciembre de 2026

Se repitió el seed dentro de una transacción de solo lectura. Detectó la instalación previa. Las huellas SHA-256 del contenido de las 22 tablas coincidieron con las obtenidas antes de la ejecución.

Se iniciaron React, FastAPI y Chrome en dos pasadas independientes. En ambas, Lucía entró, recargó, consultó las 12 rutas y vio únicamente la colección pública de Aramis. Administración devolvió HTTP 403 a Lucía. La ruta 50 cargó la fotografía desde FastAPI y mostró sus marcadores. Elena accedió al panel, que devolvió HTTP 200 y mostró 8 usuarios, 12 rutas, 2 reportes y 3 incidencias. Las peticiones externas del navegador estuvieron bloqueadas. La prueba de mapa cubrió los marcadores locales.

El rollback de cada pasada conservó la sesión anterior. Las huellas de las 22 tablas y las 241 filas coincidieron después de ambas ejecuciones. Build y lint finalizaron correctamente. Las ocho pruebas de npm pasaron.
