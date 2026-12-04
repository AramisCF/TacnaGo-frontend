# Informe de verificación de Tacna GO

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
