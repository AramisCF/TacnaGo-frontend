# Contrato de integración de Tacna GO

## Contrato implementado en la copia de QA

La referencia vigente es [Integración con FastAPI](INTEGRACION_BACKEND_REAL.md) y el OpenAPI que sirve el backend. El modo predeterminado es API. El servidor autentica con sesiones Bearer opacas y GET /me recupera la sesión. Publicaciones y perfiles usan identificadores de PostgreSQL traducidos a cadenas en React. Las fotos se cargan por multipart y las rutas referencian sus UUID. Los contratos de dominio que siguen consumiendo las pantallas se detallan más abajo.

## Propuesta histórica de la entrega frontend

Las secciones siguientes conservan las especificaciones y ejemplos anteriores a la integración. Las menciones de JWT, mock predeterminado y URLs propuestas describen esa etapa.

## Conexión

La SPA carga sus páginas por demanda. Los componentes llaman a los servicios de dominio de `src/services`. Cada operación tiene dos implementaciones seleccionadas por `apiClient.js`. El modo predeterminado `mock` importa el almacén de sesión. El modo `api` usa fetch, JSON y una URL base. Estas rutas son propuestas de coordinación. Las pruebas locales ejercitan el simulador y el cliente HTTP con respuestas controladas.

Para integrar, copiar `.env.example` a `.env.local`, establecer `VITE_DATA_MODE=api` y `VITE_API_BASE_URL=https://tu-dominio/api/v1`, y reiniciar Vite o reconstruir el bundle. Las variables VITE son públicas. Configurar CORS para el origen de la SPA y permitir Authorization y Content-Type. Configurar el alojamiento de la SPA para devolver index.html al abrir una ruta interna directamente.

## Formato y modelos

Las respuestas de listas son arrays JSON. Los identificadores son cadenas opacas, las fechas nuevas usan ISO 8601 y las métricas son números. Los modelos conservan nombres camelCase. El equipo de API puede usar alias de serialización si las columnas emplean snake_case.

| Entidad | Campos consumidos y reglas |
|---|---|
| Usuario | id, name, email (propio o administración), role (user/admin), status (active/suspended), avatar, bio, location, preferences (array de categorías), createdRoutes, completedTrips. La vista pública solo necesita los campos de perfil. |
| Ruta | id, creatorId, creatorName, title, description, category, start, destination, stops (nombres ordenados incluyendo extremos), waypoints, geometry, distanceKm, durationMin, rating, reviewCount, photos, createdAt, updatedAt opcional, hidden. Detalle añade liked y likeCount para la identidad autenticada. |
| Punto | name, lat, lng en grados WGS84. Primer punto de inicio, último de destino. Validar finitud, rangos y longitud del trayecto. |
| Geometría | GeoJSON LineString con posiciones [longitud, latitud]. Leaflet recibe [latitud, longitud]. Almacenar con SRID 4326 si se utiliza PostGIS. Conservar el orden. |
| Reseña | id, routeId, userId, userName, rating entero 1–5, comment, createdAt, status (approved/reported). Clave única (userId,routeId). El PUT actualiza el voto previo. Recalcular promedio al modificar o retirar. |
| Reacción y seguimiento | Like único por (userId,routeId). Seguimiento único por (seguidor,seguido). La comunidad añade isFollowing al perfil. |
| Biblioteca | favorites es un array de IDs. collections contiene id, name, visibility (private/public), routeIds. Quitar un favorito lo retira de las colecciones de esa cuenta. Las colecciones públicas proyectan rutas visibles como {id,title}. |
| Historial | id, userId, routeId, completedAt y route embebida. Orden descendente. Cada registro representa una visita indicada por el usuario. |
| Notificación | id, userId receptor, actorId o null, routeId o null, type (follow/route/comment/review/system), title, message, read, createdAt. |
| Incidencia | id, title, description, routeId opcional, status (abierta/en atención/cerrada). |
| Imágenes | El mock comprime JPG, PNG o WebP antes de guardar la vista previa como data URL JPEG. Máximo cuatro imágenes por ruta. Acordar validación, límites y almacenamiento de objetos para reemplazar datos embebidos por URLs HTTPS. |

## Pantallas, métodos y cuerpos

Todos los paths se añaden a la URL base. En los paths siguientes, `{id}` identifica el recurso. Las listas actuales se filtran en el navegador. Acordar paginación y filtros remotos para un catálogo grande antes de cambiar el formato de respuesta.

| Pantalla | Operación REST propuesta | Cuerpo y resultado |
|---|---|---|
| Login y registro | POST /auth/login, POST /auth/register | {email,password}, en registro también name. Ambos devuelven {access_token,user}. |
| Inicio y favoritos | GET /routes | Lista de rutas visibles. |
| Crear viaje | POST /routes | Título, descripción, categoría, fotos y waypoints. Devuelve ruta con identidad y métricas asignadas. |
| Detalle y edición | GET /routes/{id}, PATCH /routes/{id}, DELETE /routes/{id} | PATCH recibe los campos editables de creación y devuelve la ruta. DELETE puede devolver 204. |
| Mis Rutas y perfil ajeno | GET /me/routes, GET /users/{id}/routes | Listas de publicaciones visibles del autor correspondiente. |
| Social y ficha del creador | GET /users/{id}, GET /me/community, PATCH /me | Perfil, lista de comunidad o perfil actualizado. PATCH acepta name, avatar, bio, location y preferences. |
| Amigos | PUT /me/following/{id}, DELETE /me/following/{id} | ID del usuario seguido en path, respuesta 204 válida. |
| Detalle | GET /routes/{id}/reviews, PUT /routes/{id}/reviews/me | Lista o reseña guardada con {rating,comment}. |
| Detalle y moderación | POST /reviews/{id}/reports | Recibe {reason} y marca una reseña ajena como reportada. Conservar en la cola privada report.reason, report.reporterId y report.createdAt. Respuesta 204 válida. Una edición conserva la revisión pendiente. |
| Detalle | PUT /routes/{id}/like | {liked:true} devuelve {liked:true,count:1}. |
| Favoritos | GET /me/library, PUT /me/favorites/{id} | PUT recibe {saved:true/false}. Ambas operaciones devuelven la biblioteca. |
| Colecciones | POST /me/collections, PUT /me/collections/{id} | POST recibe {name}. PUT recibe {name,routeIds,visibility}. Devuelven biblioteca actualizada. |
| Perfil público | GET /users/{id}/collections | Array de {id,name,routes:[{id,title}]}, solo colecciones públicas. |
| Recorridas | GET /me/history, POST /me/history | Lista con ruta embebida. POST recibe {routeId} y registra fecha de servidor. |
| Notificaciones | GET /me/notifications, PATCH /me/notifications/{id}, PATCH /me/notifications | Lista, lectura individual o masiva. PATCH recibe {read:true}. |
| Detalle de ruta | POST /incidents | Recibe {routeId,description}. Derivar reporterId y createdAt en servidor y devolver la incidencia abierta. |
| Administración | GET /admin/overview | Objeto {users,routes,reviews,incidents}. Incluir rutas ocultas, reseñas reportadas y estados. |
| Administración | POST /admin/{grupo}/{id}/actions | {action}. users admite suspend/activate, routes hide/delete, reviews approve/delete, incidents «en atención»/«cerrada». La vista vuelve a consultar el panel tras el cambio. |

## Ejemplo de publicación

Solicitud POST /routes

```json
{"title":"Paseo por el centro","description":"Del mercado al Paseo Cívico.","category":"Turística","photos":[],"waypoints":[{"name":"Mercado Central","lat":-18.0118,"lng":-70.2474},{"name":"Paseo Cívico","lat":-18.0138,"lng":-70.2517}]}
```

Respuesta 201 de ejemplo

```json
{"id":"r42","creatorId":"u1","creatorName":"Aramis","title":"Paseo por el centro","description":"Del mercado al Paseo Cívico.","category":"Turística","start":"Mercado Central","destination":"Paseo Cívico","stops":["Mercado Central","Paseo Cívico"],"waypoints":[{"name":"Mercado Central","lat":-18.0118,"lng":-70.2474},{"name":"Paseo Cívico","lat":-18.0138,"lng":-70.2517}],"geometry":{"type":"LineString","coordinates":[[-70.2474,-18.0118],[-70.2517,-18.0138]]},"distanceKm":0.51,"durationMin":3,"photos":[],"rating":0,"reviewCount":0,"liked":false,"likeCount":0,"hidden":false,"createdAt":"2026-12-04T15:00:00Z"}
```

## Inicio y cabecera compartida

Inicio mantiene la URL `/` y los filtros en sus parámetros de consulta. El layout de las cuatro pantallas principales comparte una lista obtenida de GET /me/notifications. La campana cuenta los elementos con read === false. Tras confirmar el PATCH individual o masivo, el layout modifica la lista y actualiza contador y filtro en el mismo render. El perfil de cabecera usa la identidad de sesión y su avatar o iniciales. Cerrar sesión elimina el usuario y el token mediante la operación existente.

La publicación muestra photos[0] y recorta su encuadre mediante CSS. Un fallo de imagen activa la miniatura calculada desde waypoints; cuando tampoco hay puntos, la interfaz muestra un estado de respaldo. El autor se resuelve por creatorId con GET /users/{id}, una vez por creador en cada carga del feed, o desde la sesión para publicaciones propias. creatorName permite presentar la tarjeta mientras se resuelve el perfil.

GET /routes conserva su contrato. Si su respuesta incluye liked y likeCount personalizados, el feed los utiliza directamente. El mock ya los incluye. Para respuestas anteriores, la tarjeta consulta GET /routes/{id} al aproximarse al viewport. Devolver ambos en la lista es una optimización opcional que el equipo de API puede acordar. GET /me/library aporta los favoritos de la cuenta. PUT /routes/{id}/like y PUT /me/favorites/{id} confirman los cambios antes de actualizar el estado visual. GET /routes/{id}/reviews carga las opiniones al abrir el control de comentarios. La ruta de detalle y el perfil del autor tienen enlaces semánticos separados.

El cliente mantiene el estado de presentación durante la navegación. El servidor debe persistir reacciones, guardados y lectura por identidad autenticada, servir imágenes y validar permisos. La cabecera refleja las acciones locales confirmadas; la entrega de alertas en tiempo real desde otros dispositivos requiere coordinación adicional.

## Seguridad e integridad para integración

FastAPI debe derivar la identidad del JWT, verificar firma y caducidad y comprobar rol, estado, propiedad y visibilidad **en cada operación**. El frontend utiliza rutas protegidas por rol y conserva el token API en memoria hasta cerrar sesión o recargar. El backend debe gestionar credenciales con hashing apropiado, TLS, configuración de secretos, suspensión y políticas de renovación o revocación. OAuth requiere el registro de un proveedor, su callback y la emisión de sesión. Supabase y SQLAlchemy pertenecen exclusivamente a la capa servidor.

Entregar 400 o 422 para validación, 401 para credenciales inválidas o sesión vencida, 403 para permisos, 404 para recursos ausentes u ocultos, 409 para conflictos y 5xx para fallos internos. El cliente reconoce detail como cadena o como lista de entradas con msg. Ejemplo 422: `{"detail":[{"loc":["body","waypoints"],"msg":"Se requieren al menos dos puntos"}]}`. Un 401 con token activo devuelve al login. Un 403 mantiene la sesión. Las respuestas exitosas pueden devolver JSON o 204 según la tabla.

En una transacción, actualizar promedio, contador y alertas al valorar, ocultar contenido en todas las lecturas públicas y limpiar referencias al eliminar. Validar los archivos en servidor, asignar URLs y no aceptar campos de rol, propietario o métricas enviados por el navegador. Garantizar unicidad de seguidores, favoritos y votos. Coordinar cambios de contrato en los servicios del dominio correspondiente antes de modificar vistas.
