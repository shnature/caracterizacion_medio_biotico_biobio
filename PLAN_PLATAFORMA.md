# PLAN_PLATAFORMA.md

Hoja de ruta de **Caracterización del Medio Biótico · Cuenca del río Biobío**. Describe lo que falta añadir a la plataforma para cumplir la sección 6 de `Especificaciones.txt` y `Especificaciones_visor_web.md`, en fases.

Estado de partida: mapa base, ecosistemas con selección, registros EIB con filtro por criterio y popup, distribución, presencia y riqueza potencial para 9 especies, y leyenda, con dos barras laterales (izquierda: territorio; derecha: especies).

Reglas que aplican a todas las fases (ver `AGENTS.md`): sin frameworks ni build, datos como `window.X` en `js/data/`, nada de `innerHTML` con datos, una IIFE por archivo, registro de cada cambio en `desarrollo_log.md` y actualización de `ARCHITECTURE.md` y `DESIGN.md` cuando cambie la estructura o el diseño.

---

## Resumen

| Fase | Funcionalidad | Especificación | Tamaño | Depende de |
| --- | --- | --- | --- | --- |
| 1 | Ficha de cada EIB (catálogo) | §6 "Consulta individual" y "Consulta de información por especie" | M | — |
| 2 | Riqueza potencial por criterio | §4c "Consulta por criterios" | M | — |
| 3 | Tabla de registros con búsqueda y descarga CSV | §3.1b y §6 "consulta de registros" | M | — |
| 4 | Relación especie–ecosistema | §1 "ecosistemas en los que se encuentran" y §3.1c | S–M | Fase 1 |
| 5 | Metadatos y fuentes | §6 pie y citación | S | — |
| 6 | Consulta por punto | Uso de §4 para DIA/EIA (no está en la lista de funciones) | M | — |
| 7 | Escenarios climáticos futuros | §5 y §6 "Comparación presente–futuro" | L | Datos de proyecciones (bloqueado) |
| T | Transversal: accesibilidad, responsive, verificación | §6 (usabilidad) | S | — |

---

## Fase 1. Ficha de cada EIB

**Objetivo.** Que cada una de las 276 EIB tenga una ficha consultable, con su información de conservación, criterios y antecedentes disponibles.

**Alcance.**
- Selector de especie en el panel derecho (ya existe en "Registros"). Al elegir una especie, se muestra su ficha en un panel nuevo "Ficha de especie", debajo del de registros.
- Contenido de la ficha:
  - nombre científico y nombre común (si existe);
  - grupo (clase) y taxón;
  - criterios EIB que cumple;
  - estado de conservación (RCE/UICN) y origen;
  - descripción de distribución y hábitat (si existe);
  - dimensión cultural o uso tradicional (si existe);
  - número de registros dentro de la cuenca;
  - si tiene modelo de distribución potencial (sí/no);
  - ecosistemas con registros (cuando esté la fase 4).
- Las especies sin registros (6) y sin modelo muestran esos datos como "sin registros" o "sin modelo", no quedan en blanco.

**Datos.**
- Nuevo `js/data/fichas_eib.js` (`window.FICHAS_EIB`), generado desde `Data/presencias/`: los cinco CSV de criterios y `especies_unicas.csv`.
- Fuentes por campo:
  - nombre común, taxón, distribución y dimensión cultural: `Especies_distRestringida.csv`, `Especies_singulares.csv`, `Especies_valorCultural.csv` (las amenazadas no tienen esas columnas);
  - estado de conservación y origen: `especies_amenazadas_modelables.csv` y `especies_unicas.csv`.
- Riesgo de datos: `especies_unicas.csv` solo tiene `Especie`, `eecc` y `Origen`. Hay que verificar cuántas endémicas tienen `eecc` vacío antes de diseñar la ficha. Las endémicas sin datos de ficha mostrarán solo lo que exista.

**Archivos.** `index.html` (panel nuevo), `js/app.js` (función que llena la ficha al cambiar el selector), `css/style.css` (lista de definición con `.info-list`, que ya existe), `js/data/fichas_eib.js`, `ARCHITECTURE.md` §5, `DESIGN.md` (panel).

**Criterios de aceptación.**
- Las 276 especies tienen ficha. Ninguna muestra `undefined` ni campos vacíos sin aviso.
- La ficha se sincroniza con el selector de registros.
- Texto de la ficha con `textContent`.

---

## Fase 2. Riqueza potencial por criterio

**Objetivo.** Permitir ver la riqueza potencial separada por criterio EIB: amenazadas, endémicas, singulares, de distribución restringida y de valor cultural (§4c).

**Alcance.**
- Cinco rasters derivados nuevos: `riqueza_<criterio>.tif`, con la suma de presencias de las especies modeladas que cumplen ese criterio.
- Panel "Modelos potenciales": agregar la opción "Riqueza por criterio" con un selector del criterio. Se usa la misma rampa viridis (0 a 5 o al máximo que resulte).
- Riqueza total (ya existe) queda como la opción general.

**Restricción importante.** Solo 9 de las 276 EIB tienen modelo. Cada riqueza por criterio cuenta solo esas 9. La leyenda y la nota deben decirlo ("basado en 9 especies modeladas").

**Datos.** Entrada: `Data/rasters/derivados/presencia_<especie>.tif` y la clasificación por criterio de cada especie modelada. Salida: `Data/rasters/derivados/riqueza_<criterio>.tif` y `js/data/presencia_riqueza.js` ampliado. Procedimiento en `desarrollo_log.md`.

**Archivos.** Script temporal fuera del proyecto, `js/data/presencia_riqueza.js`, `index.html`, `js/app.js`, `DESIGN.md`, `ARCHITECTURE.md` §5.5.

**Criterios de aceptación.**
- Para cada criterio, la suma de presencias de sus especies coincide con el raster.
- La nota del panel indica que el cálculo usa 9 especies modeladas.
- Sin errores de consola al cambiar de criterio.

---

## Fase 3. Tabla de registros con búsqueda y descarga

**Objetivo.** Consultar los 7.595 registros en forma de tabla, buscar por nombre y descargar el resultado.

**Alcance.**
- Botón o sección "Tabla de registros" en el panel derecho (o un panel desplegable en el mapa, según el espacio). Se decide en el diseño.
- Columnas: especie, año, estado de conservación, origen, criterio, longitud, latitud.
- Búsqueda por especie (campo de texto) y los mismos filtros del mapa: criterio y especie.
- Paginación simple (por ejemplo, 50 filas por página) para no renderizar 7.595 filas a la vez.
- Descarga CSV de lo que está filtrado, con `Blob` y un enlace temporal. No requiere librería.

**Datos.** Usa `window.EIB_REGISTROS` y `window.EIB_ESPECIES`, ya cargados. No hay datos nuevos.

**Archivos.** `index.html` (sección y tabla), `js/app.js` (render de la tabla, búsqueda, paginación y exportación), `css/style.css`, `DESIGN.md` (tabla).

**Criterios de aceptación.**
- Buscar "Percilia" muestra solo sus registros.
- La descarga CSV coincide con el número de filas filtradas.
- La tabla tiene encabezados `th` con `scope`, y es navegable con teclado.

---

## Fase 4. Relación especie–ecosistema

**Objetivo.** Indicar en qué pisos vegetacionales (Luebert y Pliscoff) se encuentra cada especie (§1 y §3.1c).

**Alcance.**
- En la ficha (Fase 1): lista de ecosistemas con registros de la especie, con su número de registros.
- En "Ecosistema seleccionado" (panel izquierdo): número de EIB con registros en ese piso.

**Datos.** Cruce espacial, hecho una sola vez en el preproceso: cada registro dentro de la cuenca se asigna a su piso (punto dentro del polígono, con la misma regla par-impar que el recorte). Salida: campo nuevo en `fichas_eib.js` y conteo por piso en `ecosistemas.js` o en un archivo aparte.

**Archivos.** Script temporal, `js/data/fichas_eib.js`, `js/data/ecosistemas.js` (si se agrega el conteo), `js/app.js`, `ARCHITECTURE.md` §5.

**Criterios de aceptación.**
- La suma de registros por piso coincide con el total de registros en la cuenca (7.595), salvo los que caen en más de un piso. Se documenta el criterio de desempate.
- Cada ficha con registros muestra al menos un piso.

---

## Fase 5. Metadatos y fuentes

**Objetivo.** Que la plataforma sea citable y revisable.

**Alcance.**
- Sección "Acerca de los datos" con:
  - fuentes: GBIF, SIMBIO, SMA (según corresponda a cada registro), Luebert y Pliscoff para ecosistemas;
  - rango de años de los registros, número de registros y de especies;
  - método de modelación: presencia por umbral 0.35, distribución en rango 0 a 1, supuesto sobre `-Infinity`;
  - fecha de generación de los datos y versión del visor.
- Enlace a `Especificaciones_visor_web.md` solo si se decide publicarlo (ver decisiones pendientes).

**Datos.** Los números se calculan en el preproceso y quedan en `js/data/metadatos.js` (`window.METADATOS`).

**Archivos.** `index.html`, `js/app.js` (llenado de la sección), `js/data/metadatos.js`, `css/style.css`.

**Criterios de aceptación.**
- Cada número del panel coincide con los datos cargados.
- Las fuentes aparecen con su nombre oficial.

---

## Fase 6. Consulta por punto

**Objetivo.** Hacer clic en un lugar del mapa y ver qué EIB tienen presencia potencial ahí. Es el uso más directo para contextualizar un proyecto en un DIA o EIA, aunque la especificación no lo lista como función.

**Alcance.**
- Clic en el mapa (sin ecosistema ni registro bajo el cursor): popup con las especies modeladas que tienen presencia potencial en ese punto y el valor de distribución.
- Solo para las 9 especies modeladas, con la misma salvedad de la Fase 2.

**Decisión técnica pendiente.** Hay dos caminos:
- A. Leer los PNG de presencia ya embebidos, con un `canvas` fuera del DOM y `getImageData`. No requiere datos nuevos, pero depende de que el navegador no marque como contaminado el canvas con data URI (hay que probarlo en Chrome y Firefox).
- B. Generar una tabla pequeña de presencia por punto (cuadrícula de 871 × 941 celdas con 9 bits). Más pesada, pero no depende de la lectura de imágenes.

Recomiendo probar A primero, porque no añade datos.

**Criterios de aceptación.**
- En un punto con presencia de una especie, el popup la lista; en uno sin presencia, indica "ninguna especie modelada".
- Probado en Chrome y Firefox.

---

## Fase 7. Escenarios climáticos futuros (bloqueada)

**Objetivo.** Cumplir §5 y la comparación presente–futuro de §6.

**Bloqueo.** No hay proyecciones de distribución futura en `Data/`. Esta fase necesita:
- escenarios climáticos seleccionados (por ejemplo, SSP2-4.5 y SSP5-8.5), con el período y el modelo climático;
- la distribución potencial futura por especie, en el mismo formato que la actual;
- una regla para clasificar cada celda como mantenida, reducida, expandida o desplazada.

**Cuando haya datos**, el visor necesitará un selector de escenario, la riqueza futura y una capa de comparación con cuatro categorías de color. Se planifica después de las fases 1 a 6.

---

## Fase T. Transversal

- **Accesibilidad.** Ecosistemas y registros no son enfocables con teclado (pendiente desde el inicio). Evaluar un listado alternativo de ecosistemas y de registros en la tabla de la Fase 3. Revisar contraste de la leyenda viridis y de la presencia.
- **Responsive.** Verificar con captura los breakpoints de 1024 y 640 px, con las barras apiladas y el nuevo panel de fichas (pendiente desde la reorganización de barras).
- **Verificación.** Mantener la prueba con Chrome y Puppeteer (script temporal) para cada fase, con el criterio de "sin errores de consola".
- **Rendimiento.** Revisar el tamaño total de `js/data/` a medida que se agregan fichas, tabla y riqueza. Hoy suma unos 3,3 MB.

---

## Decisiones pendientes (para el usuario)

1. **Significado de `-Infinity`** en los rasters originales. Hoy se trata como ausencia. Confirmar con la fuente del modelo.
2. **Especies marinas o costeras** (*Balaenoptera borealis*, *Calidris canutus*). Hoy se excluyen de los modelos. ¿Se muestran en el catálogo de EIB con la leyenda "sin modelo demostrativo", o se excluyen también del catálogo?
3. **Fecha de extracción de registros** y versión de las fuentes, para la Fase 5.
4. **Fichas de endémicas sin datos.** ¿Se completan con otra fuente (por ejemplo, SIMBIO) o se muestran con los datos disponibles?
5. **Publicación de la especificación** desde el visor (sí o no).
6. **Consulta por punto** (Fase 6): ¿se incluye en la primera entrega o se deja para después de la ficha?

---

## Orden recomendado

1. Resolver decisiones 1 a 4 (datos).
2. Fase 1 (ficha), porque las fases 4 y 5 dependen de sus datos.
3. Fase 2 (riqueza por criterio) y Fase 3 (tabla), en paralelo.
4. Fase 4 (ecosistemas) y Fase 5 (metadatos).
5. Fase 6, si se decide incluirla.
6. Fase T durante todo el proceso, y revisión final de responsive.
7. Fase 7 cuando existan proyecciones climáticas.
