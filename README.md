# Caracterización del medio biótico de la cuenca del río Biobío

Visor cartográfico demostrativo de las Especies de Interés para la Biodiversidad (EIB) de la cuenca del río Biobío: pisos vegetacionales, registros de presencia y modelos de distribución potencial, en una sola pantalla.

**Demo:** <https://shnature.github.io/caracterizacion_medio_biotico_biobio/>

![Vista general del visor](docs/captura.png)

## Qué muestra

- **21 unidades de ecosistema** agrupadas en 6 formaciones y ordenadas de menor a mayor altitud, con selección por mapa o por lista.
- **7.595 registros de presencia** dentro de la cuenca, de 270 especies EIB, filtrables por criterio y por especie.
- **Tres modelos potenciales** para las 9 especies con modelación: distribución (0 a 1), presencia (umbral 0,35) y riqueza (0 a 5).

## Alcance demostrativo

La versión demostrativa modela 9 especies. Se excluyen las de ambiente marino o costero (*Balaenoptera borealis* y *Calidris canutus*). El catálogo completo de EIB está en modelación progresiva. El aviso del sitio lo declara de forma permanente.

## Cómo abrirlo

No tiene build ni servidor: **abre `index.html` con doble clic**. Está pensado para funcionar desde `file://` sin instalar nada.

- Requiere un navegador con WebGL (Chrome, Edge o Firefox recientes).
- Las capas base de terreno y satelital se piden a Esri, así que necesitan conexión. Sin conexión el visor sigue funcionando con el fondo neutro, los ecosistemas, los registros y los modelos, que van embebidos.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Estructura de la interfaz y carga de scripts. |
| `css/style.css` | Tokens y estilos. |
| `js/app.js` | Mapa, selección de ecosistemas, filtros y modelos. Una sola IIFE. |
| `js/data/` | Datos ya procesados, como scripts `window.X`. |
| `vendor/maplibre-gl/` | MapLibre GL JS 5.24.0 (BSD-3), con su licencia. |
| `docs/` | Captura para este README. |

## Datos y fuentes

- Registros de presencia: GBIF y SIMBIO/MMA.
- Pisos vegetacionales: Luebert y Pliscoff.
- Límite de la cuenca: clasificación de cuencas hidrográficas de Chile.
- Capas base: Esri (`World_Shaded_Relief` y `World_Imagery`), con atribución visible en el mapa.

Los datos de origen no se publican en este repositorio. El visor consume únicamente los archivos procesados de `js/data/`, recortados a la cuenca y reproyectados a WGS84 (EPSG:4326).

## Documentación

- **[DESIGN.md](DESIGN.md):** dirección visual, tokens, componentes, copy y checklist de revisión.
- **[AGENTS.md](AGENTS.md):** reglas de trabajo del proyecto y restricciones técnicas.
- **[PLAN_PLATAFORMA.md](PLAN_PLATAFORMA.md):** hoja de ruta por fases.

Los documentos internos de arquitectura, registro de cambios, especificación funcional y bases teóricas no se publican; `PLAN_PLATAFORMA.md` puede referirse a ellos.

## Stack

HTML, CSS y JavaScript sin frameworks, sin paso de build y sin gestor de paquetes en tiempo de ejecución. MapLibre GL JS 5.24.0 vendorizado; los datos se entregan como scripts `window.X` para evitar `fetch`, que `file://` bloquea.

## Licencia

El código está bajo licencia MIT (ver [LICENSE](LICENSE)). Los datos conservan las licencias de sus fuentes de origen y no están cubiertos por ella.
