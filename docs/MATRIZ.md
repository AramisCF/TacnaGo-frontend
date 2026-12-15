# Matriz de cumplimiento de Tacna GO

## Integración full stack en QA · 11 de diciembre

| Alcance | Estado | Evidencia |
|---|---|---|
| Sesión, rutas, mapa e interacciones | Cumplido en la copia de QA | React usa el cliente HTTP. FastAPI identifica al actor y persiste en PostgreSQL. La suite comprueba recarga, propiedad y revocación. |
| Fotos y biblioteca | Cumplido en la copia de QA | Multipart, asociación ordenada, lectura, favoritos y colecciones verificados. |
| Administración y moderación | Cumplido en la copia de QA | Acceso por rol, reportes e incidencias probados con registros QA. |
| Integración en Supabase | Pendiente | El ensayo utiliza una copia restaurada. El despliegue remoto requiere aprobación. |
| Almacenamiento en despliegue, TLS y disponibilidad | Pendiente de verificación en despliegue | QA utiliza disco local. Las pruebas funcionales no miden disponibilidad en producción. |

[Resultados y alcance de las pruebas](PRUEBAS.md). Las clasificaciones de las etapas siguientes son históricas.

## Segunda etapa visual · Inicio y comunidad

| Mejora | Requisitos | Estado | Evidencia |
|---|---|---|---|
| Cabecera compartida con campana, perfil y salida | RNV01, RNF04 | Cumplido | El layout de las cuatro páginas conserva el orden y los destinos en los siete anchos. La suite verifica el nombre de la sesión, botón de salida y limpieza del usuario. |
| Contador de pendientes | RNV01 | Cumplido | La lectura individual cambia el contador de 2 a 1. Marcar todas oculta el indicador; el resultado se conserva al navegar. |
| Inicio y feed vertical | RF02, RF06, RI02 | Cumplido | La URL principal y sus filtros se conservan. Chrome comprueba el orden vertical y que la búsqueda reaparece al volver desde una ruta. |
| Autor, fotografía y respaldo | RF04, RI02 | Cumplido | Foto local identificada como muestra, recorte sin deformación, miniatura geográfica en rutas sin foto y recuperación tras error de imagen. |
| Apertura y acciones por teclado | RF05, RNV02, RP02 | Cumplido | Clic sobre la foto y Enter en el título abren la ruta correcta. Espacio activa el like. Consulta de comentarios y guardado permanecen en Inicio y los estados sobreviven a filtros y navegación. |
| Identidad roja y diseño adaptable | RI03, RNF04 | Cumplido | Chrome comprueba cero desbordamiento en las cuatro páginas a 320, 360, 390, 430, 768, 1024 y 1280 px. Cabecera con objetivos de al menos 44 × 44 px. Continúa la clasificación parcial de RNF04 para el estudio con participantes. |

El nombre visible **Inicio** sustituye a **Global** en la aplicación. Las menciones de Global en la evidencia de la etapa anterior conservan su denominación histórica. [Resultados y capturas](PRUEBAS.md).

## Resultado de la entrega frontend

| ID | Estado | Evidencia y dependencia restante |
|---|---|---|
| RF01 | Parcialmente cumplido | Registro, reingreso tras recarga, errores de acceso, perfiles, avatar editable y preferencias. OAuth y autenticación real requieren proveedor y backend. |
| RF02 | Cumplido | Categoría, límite de duración y calificación combinables. Prioridad temática y cercanía aproximada al Paseo Cívico. La arquitectura de contenido del PDF sustituye dificultad por paradas. |
| RF03 | Cumplido | Selección en mapa y por teclado, inicio/destino/paradas, edición de nombres, foto con vista previa, publicación, edición y eliminación verificadas. |
| RF04 | Cumplido | Marcadores con popup y polilínea verificados en Chrome. Desfase máximo de 0,52 px tras zoom y centrado, con capa de prueba y esquema de respaldo. Lista de puntos y estimaciones disponibles. |
| RF05 | Cumplido | Voto único, comentario, reacción y guardado. Reporte con motivo desde Detalle, cola privada, aprobación y eliminación en administración. Chrome y tests de moderación aprobados. |
| RF06 | Cumplido | Palabras en título, destino, creador, descripción y paradas. Se verificaron combinación de términos, acentos y retorno a los filtros. |
| RNF01 | Parcialmente cumplido | Prueba fría bajo 4G emulada para catálogo y geometría local. El tiempo total de la API desplegada y de los mosaicos remotos requiere medición en producción. |
| RNF02 | No verificable desde el frontend | La disponibilidad del 99,5 % requiere despliegue y observación del servicio en el tiempo. |
| RNF03 | No verificable desde el frontend | Cliente Bearer, expiración y permisos de navegación comprobados. TLS, hashing, políticas de credenciales y validación de JWT corresponden a servidor e infraestructura. |
| RNF04 | Parcialmente cumplido | Se comprobaron anchos 320, 360, 390, 768 y 1280 px. Para las metas SUS ≥68 y éxito ≥90 % hace falta el estudio con participantes. |
| RD01 | Parcialmente cumplido | Waypoints WGS84 y geometría GeoJSON verificados. Persistencia e índices PostGIS pendientes del backend. |
| RD02 | Parcialmente cumplido | Selección, vista previa y compresión JPEG en cliente verificadas en el flujo de publicación. Almacenamiento, validación de contenido y optimización del repositorio pendientes del backend. |
| RD03 | Parcialmente cumplido | El mock actualiza un voto por (usuario,ruta), recalcula el promedio y refleja la moderación. Falta unicidad transaccional en la base de datos. |
| RI01 | Cumplido | Leaflet con zoom, ajuste al recorrido, ubicación puntual opcional y conmutación calles/esquema. El test proporciona una ubicación ficticia con permiso. |
| RI02 | Cumplido | Miniaturas generadas desde puntos de cada ruta y tarjetas con duración, distancia, número de puntos y estrellas. Comprobado en Global e historial. |
| RI03 | Cumplido | Control de alto contraste persistente, contraste de textos y bordes en pantallas, estado del control comprobado en navegador. |
| RNV01 | Cumplido | Cinco módulos, búsqueda en Global, colecciones y Mis Rutas desde Social. Redirecciones según sesión y rol probadas en URLs directas. |
| RNV02 | Cumplido | La parada abre un popup sobre el mapa. Cerrar el popup conserva la vista. Volver desde publicación conserva la búsqueda en URL. |
| RP01 | Cumplido | Preferencias por usuario. La prueba selecciona Gastronomía en Social y verifica la primera tarjeta de Global. |
| RP02 | Cumplido | Guardado y retirada, creación y cambio de nombre, selección de rutas, colecciones privadas por defecto y publicación opcional en el perfil. |

La clasificación «Cumplido» evalúa el alcance de demostración solicitado para la interfaz. La validación de datos reales, permisos definitivos, infraestructura y métricas de producción pertenece a la siguiente integración. El [informe](PRUEBAS.md) describe el entorno y los límites de la evidencia.

**Decisiones de alcance.** El perfil administrador se conserva según el modelo navegacional de la página 29. Las preferencias y colecciones se implementan por instrucción expresa aunque la matriz original las dejaba pendientes. La creación usa Leaflet, OpenStreetMap y métricas simuladas. Las visitas al historial se registran mediante una acción explícita. Se excluyen importes del modelo y de las pantallas.

### Entregas complementarias verificadas

| Funcionalidad | Estado | Resultado |
|---|---|---|
| Gestión administrativa de usuarios y rutas | Cumplido | Suspender/reactivar y ocultar/eliminar en Chrome; comprobación de rutas protegidas de ambos roles. |
| Incidencias | Cumplido | Alta desde Detalle, descripción vinculada a la ruta, atención y cierre desde Administración. Rechazo de transiciones posteriores al cierre. |
| Recorridas y avisos | Cumplido | Registro explícito de visita y búsqueda; llegada a perfil, filtrado de alertas y contador tras marcar todas. |
| Entrega técnica del frontend | Cumplido | README, .env.example, contrato, pruebas automatizadas y resultados en PRUEBAS.md. |
| Validación extremo a extremo contra FastAPI y servicios desplegados | Pendiente | Requiere el backend acordado, configuración de identidad, base de datos y repositorio multimedia. |

## Estado al retomar el desarrollo

El build y el lint ya pasaban. La evidencia funcional y de integración se registra por separado. Las páginas 7–9, 12–13 y 27–33 de la documentación definen los requisitos y recorridos.

| ID | Implementación existente | Estado inicial | Comprobación o dependencia pendiente |
|---|---|---|---|
| RF01 | Acceso demo, registro, perfil y preferencias | Parcialmente cumplido | OAuth y gestión de credenciales real |
| RF02 | Catálogo, categoría, duración y estrellas | Parcialmente cumplido | Combinación de filtros en navegador |
| RF03 | Mapa editable, POI, fotos y publicación | Parcialmente cumplido | Alta, edición y eliminación de extremo a extremo |
| RF04 | Polilínea, puntos, estimaciones y esquema local | Parcialmente cumplido | Interacción con marcadores y fallo de mosaicos |
| RF05 | Comentarios, voto por cuenta, favoritos y me gusta | Parcialmente cumplido | Actualización entre pantallas |
| RF06 | Búsqueda por ruta, destino y creador | Parcialmente cumplido | Recuperación del filtro al volver |
| RNF01 | Carga diferida de pantallas y mapa | Parcialmente cumplido | Medición en 4G |
| RNF02 | Disponibilidad del despliegue | No verificable desde el frontend | Monitorización del servicio |
| RNF03 | Cliente Bearer y sesión vencida | No verificable desde el frontend | HTTPS, hashing y autorización real |
| RNF04 | Diseño adaptable | Parcialmente cumplido | Pruebas por ancho y estudio SUS |
| RD01 | Coordenadas y LineString | Parcialmente cumplido | Persistencia en PostGIS |
| RD02 | Compresión y vista previa local | Parcialmente cumplido | Repositorio multimedia |
| RD03 | Un voto por usuario y ruta | Parcialmente cumplido | Restricción persistente y moderación |
| RI01 | Zoom, centrado y capas | Parcialmente cumplido | Verificación en navegador |
| RI02 | Tarjeta con métricas y miniatura | Parcialmente cumplido | Verificación de la tarjeta |
| RI03 | Control de alto contraste | Parcialmente cumplido | Legibilidad de pantallas |
| RNV01 | Cinco accesos y separación de roles | Parcialmente cumplido | Entradas directas y permisos |
| RNV02 | Popup y retorno desde detalles | Parcialmente cumplido | Conservación del contexto |
| RP01 | Prioridad de categorías por cuenta | Parcialmente cumplido | Orden real del feed |
| RP02 | Favoritos y colecciones privadas | Parcialmente cumplido | Alta, renombrado y selección |

| Entrega | Estado inicial |
|---|---|
| Social, historial, notificaciones, CRUD y administración | Implementados en mock, pendientes de pruebas integradas |
| Contrato REST, README operativo e informe de pruebas | Pendiente |
| Pruebas automatizadas de servicios, interfaz y navegación | Pendiente |
