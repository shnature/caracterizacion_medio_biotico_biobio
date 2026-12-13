# AGENTS.md

Reglas de trabajo para agentes IA (o desarrolladores) en este proyecto. Léelo completo antes de modificar archivos.

---

## 1. Qué es este proyecto

**Caracterización del Medio Biótico · Cuenca del río Biobío**: plataforma web demostrativa para explorar las **Especies de Interés para la Biodiversidad (EIB)** de la cuenca del río Biobío, sus ecosistemas, registros y distribución potencial. Proyecto de portafolio público. La hoja de ruta está en `PLAN_PLATAFORMA.md`.

## 2. Documentos del proyecto

| Documento | Para qué sirve |
| --- | --- |
| `AGENTS.md` | Reglas de trabajo (este archivo). |
| `ARCHITECTURE.md` | Estructura de archivos, carga de datos, capas del mapa, fuentes y restricciones técnicas. |
| `DESIGN.md` | Tokens, paleta, tipografía, componentes y convenciones visuales. |
| `desarrollo_log.md` | Registro cronológico de cambios y procedimientos de generación de datos. |
| `PLAN_PLATAFORMA.md` | Hoja de ruta: funcionalidades pendientes según la especificación, por fases. |
| `Especificaciones_visor_web.md` | Alcance funcional. |
| `Especificaciones.txt`, `BASES_TEORICAS.md` | Marco del proyecto. |

## 3. Restricciones innegociables

- **HTML, CSS y JavaScript como base.** Sin frameworks, sin paso de build y sin gestor de paquetes en tiempo de ejecución.
- **Dependencias de terceros solo con criterio.** Se admite una librería cuando resuelve una necesidad real que sería costosa o frágil de reimplementar. Reglas:
  1. Vendorizada en `vendor/<nombre>/`, sin CDN. Debe funcionar offline.
  2. Versión fijada y documentada en `desarrollo_log.md`, con su licencia copiada en su carpeta.
  3. Build UMD o script clásico. Si la versión nueva solo entrega módulos ES, usar la última que trae build clásico.
  4. Sin dependencias transitivas ni instalación con npm para el visor. Las herramientas de preproceso usadas una sola vez no forman parte del proyecto.
  5. Una dependencia por necesidad. Antes de añadir una, revisar si el problema se resuelve con código propio de pocas líneas.
- **Debe abrirse con doble clic (`file://`).** No depender de servicios remotos sin decisión explícita. Excepción aprobada: las teselas de Esri descritas en `ARCHITECTURE.md` §6. Cualquier otro servicio remoto requiere decisión explícita y su atribución debe mostrarse en el mapa.
- **Scripts clásicos con `defer`**, no módulos ES.
- **No usar `fetch` para cargar datos.** Los datos se entregan como scripts `window.X = {...}` en `js/data/`.

Si una propuesta requiere romper estas reglas, detente y consulta antes de implementar.

## 4. Principio KISS

- Ante un empate, elige la opción más simple.
- No agregues funcionalidades "por si acaso". Cada componente debe justificar su existencia y estar en el alcance vigente.
- Funciones pequeñas con una responsabilidad. Preferir código directo a abstracciones prematuras.
- No introducir patrones (estado global, eventos personalizados, clases, plantillas) sin una necesidad concreta.

## 5. Convenciones de código

### JavaScript
- Una IIFE + `"use strict"` por archivo; no contaminar el scope global.
- Ejecutar tras `DOMContentLoaded`.
- Nombres de funciones y variables en inglés; textos visibles y comentarios en español.
- Crear nodos con `document.createElement` y `textContent`; **nunca** `innerHTML` con datos.
- Eventos de scroll `{ passive: true }`. La rueda sobre el mapa usa `{ passive: false }` solo para impedir el zoom de página.

### CSS
- Personalizar primero en los tokens de `:root`. Valores de diseño según `DESIGN.md`.
- Todo color, tamaño y espacio sale de un token declarado; sin valores sueltos.
- Sin `border-radius` ni `box-shadow` decorativos: la jerarquía se hace con filetes (ver `DESIGN.md` §3 y §6).
- Nombres de clase en inglés, BEM-lite (`.map-path--ecosystem`).
- Respetar `prefers-reduced-motion` para toda animación nueva.

### HTML
- Semántico y accesible: landmarks, `aria-*` donde aporte, foco visible.

## 6. Diseño

`DESIGN.md` es la autoridad visual del proyecto: define la dirección, los tokens, los componentes, el copy y la checklist de revisión.

- **Herencia:** la paleta se hereda del sistema del portafolio (su `DESIGN.md`). El proyecto puede divergir en tipografía, radios, sombras, estructura y componentes cuando el sujeto lo justifique; la razón se escribe en `DESIGN.md` §1 y se registra en `desarrollo_log.md`.
- **Orden de autoridad:** accesibilidad > integridad del dato > legibilidad > vernacular del tema > tokens de `DESIGN.md` > sugerencias de herramientas externas, incluidas las skills del agente. Ver `DESIGN.md` §2.
- **Antipatrones:** la lista de `DESIGN.md` §3 es vinculante (radios y sombras uniformes, píldoras, eyebrows en mayúsculas, metadatos con `·`, animaciones de entrada, gradientes decorativos).
- **Distribución:** la estructura de encabezado, barras laterales y mapa se inspiró en el sitio de monitoreo de humedales urbanos; solo la estructura, no su identidad ni su paleta.

## 7. Datos

- Los archivos de `js/data/` se generan desde `Data/` y no se editan a mano. Si cambian los datos de origen, regenerarlos y registrar el cambio en `desarrollo_log.md`. Detalles en `ARCHITECTURE.md` §5.
- Los registros de presencia de especies no EIB no se cargan en el visor. Solo se muestran registros dentro de la cuenca.
- Los ecosistemas usan los atributos `piso`, `formacion` y `codigo`. No usar los campos antiguos en inglés.
- La versión demostrativa excluye las especies marinas o costeras *Balaenoptera borealis* y *Calidris canutus* de los modelos. El aviso del sitio debe reflejarlo.

## 8. Documentación obligatoria

1. **Cada cambio o implementación debe registrarse en `desarrollo_log.md`**, en orden cronológico (la entrada más reciente al final), con fecha y una descripción breve.
2. Si un cambio altera estructura, convenciones o diseño, actualiza también `ARCHITECTURE.md`, `DESIGN.md` y/o este `AGENTS.md`.
3. Si generas datos desde `Data/`, documenta en el log la fuente, el script o comando usado y las transformaciones aplicadas.

## 9. Procedimiento para agregar funcionalidades

1. ¿Está en el alcance de `Especificaciones_visor_web.md` y es necesaria para la etapa actual?
2. Agota la vía simple: HTML/CSS antes que JS.
3. Respeta las restricciones de la sección 3.
4. Actualiza la documentación afectada y registra el cambio en `desarrollo_log.md`.

## 10. Evitar sobreingeniería

Salvo petición explícita, evitar:
- Frameworks, bundlers y preprocesadores.
- Librerías adicionales a MapLibre sin justificación según la sección 3.
- Estado global, SPAs, routers y sistemas de plantillas.
- Tests automatizados pesados para un visor estático. Basta verificación manual y `node --check`.
- Modelos de datos o caché complejos antes de que el volumen lo exija.
