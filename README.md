# Tacna GO

Guía colaborativa de recorridos por Tacna para Ingeniería Web y Aplicaciones Móviles. El proyecto existente ejecuta una SPA React + Vite con JavaScript, React Router, CSS, Lucide y React Leaflet.

## Ejecución

Con Node compatible con el proyecto (verificado con Node 26.9.0) y npm, ejecutar desde la carpeta del proyecto:

```sh
npm ci
npm run dev
```

Abrir la dirección local que muestra Vite. Con dependencias ya instaladas basta el segundo comando. El modo API es el predeterminado. Inicia primero el backend contra la copia de QA según la [guía integrada](docs/INTEGRACION_BACKEND_REAL.md). Para usar las cuentas de demostración siguientes, selecciona `VITE_DATA_MODE=mock` en `.env.local` y reinicia Vite. En el modo mock, la pestaña conserva sus datos al recargar. Una sesión nueva de navegador aislada empieza con las muestras iniciales. Usar únicamente información y credenciales ficticias para registrar perfiles de demostración.

| Perfil | Correo | Contraseña demo |
|---|---|---|
| Aramis | demo@tacnago.pe | 123456 |
| Administración | admin123@tacnago.pe | 654321 |

## Recorrido de demostración

1. En **Inicio**, buscar un destino o un creador y combinar categoría, duración y estrellas. Abrir el detalle y volver para recuperar el filtro.
2. En **Crear Viaje**, elegir inicio, destino y paradas tocando el mapa o seleccionando lugares. Nombrar los puntos, adjuntar fotos y publicar. En **Mis Rutas**, comprobar precarga, editar o eliminar con confirmación.
3. En **Detalle**, tocar los marcadores, alternar calles y esquema, centrar, valorar, guardar, dar me gusta y registrar una visita. Reportar una reseña ajena con motivo o enviar una incidencia asociada a la ruta. Las distancias y duraciones de creación son aproximaciones.
4. En **Social**, editar el perfil y las categorías, buscar usuarios, seguir o dejar de seguir, abrir perfiles y consultar sus rutas. En **Favoritos y colecciones**, crear una colección, cambiar su nombre y visibilidad y seleccionar las rutas guardadas.
5. En **Recorridas**, buscar por ruta o creador. En **Notificaciones**, alternar filtros, abrir el destino de una alerta y marcar todas como leídas.
6. Cerrar sesión desde Inicio e ingresar con el administrador. Desplegar una fila de cada módulo para suspender/reactivar usuarios, ocultar/eliminar rutas, aprobar/eliminar reseñas o atender/cerrar incidencias.

Inicio reúne publicaciones verticales con autor, fecha, foto principal o esquema de la ruta. Se puede abrir la publicación completa con el título o pulsando el cuerpo de la tarjeta. Los controles de comentarios, me gusta y guardado actúan en el feed. Inicio, Social, Notificaciones y Recorridas comparten la campana con contador de pendientes, el acceso al perfil y el cierre de sesión.

La muestra «Ruta hacia Calana» utiliza una fotografía de prueba de la iglesia Virgen del Rosario. Fotografía de Antuaneg18, archivo original conservado y encuadre adaptable en pantalla. [Obra original](https://commons.wikimedia.org/wiki/File:Virgen_del_rosario.jpg) · [Licencia CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Verificación

```sh
npm run lint
npm test
npm run build
npm run test:ui
npm run test:ui:api
npm run preview
```

La suite `test:ui` compila el modo mock en una carpeta temporal y lo ejecuta en un servidor temporal de loopback, con un perfil aislado de Chrome, Chromium o Edge. Busca el ejecutable en ubicaciones habituales o admite la variable BROWSER_PATH. El mapa usa mosaicos de prueba y un fallo de red controlado durante estas pruebas.

## Estructura y entrega

| Ruta | Función |
|---|---|
| src/pages/ | Login, Inicio, Crear/Editar, Detalle, Mis Rutas, Social, Perfil público, Favoritos, Recorridas, Notificaciones y Administración. |
| src/components/ | Navegación, protección por rol, tarjetas, mapa, miniatura, edición de perfil y acciones de ruta. |
| src/hooks/ | Estado de filtros en URL y ejecución de acciones asíncronas. |
| src/services/ | Servicios de dominio, cliente REST, simulador, geometría, imágenes y filtrado. |
| src/styles/, public/, src/assets/ | Estilos compartidos e identidad visual, favicon y recursos del proyecto. |
| tests/ | Casos con Node y recorrido funcional con Playwright Core. |
| docs/ | Matriz de requisitos, resultados y contrato para el equipo backend. |
| .env.example | Modo y URL pública de API. |

Leaflet y React Leaflet proporcionan el mapa y sus controles. Playwright Core es una dependencia de desarrollo para las pruebas con un navegador instalado. En la demo, el navegador solicita los mosaicos visibles de OpenStreetMap con atribución y caché HTTP. La capa esquemática funciona sin mosaicos y permite editar los puntos. Para producción, acordar un proveedor acorde al tráfico. [Política de mosaicos de OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/)

Las capturas de las cuatro páginas principales y la comparación móvil/escritorio de Inicio están en [capturas de la comunidad](docs/capturas/comunidad/).

Consultar la [matriz](docs/MATRIZ.md), el [informe de pruebas](docs/PRUEBAS.md) y el [contrato frontend–backend](docs/FRONTEND_BACKEND_HANDOFF.md).

## Presentación universitaria local

El [manual de presentación](docs/PRESENTACION.md) contiene el arranque en modo API, las cuentas, el catálogo y las instrucciones para pgAdmin.
