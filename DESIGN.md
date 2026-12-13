# DESIGN.md

Sistema visual del visor EIB. Autoridad única sobre color, tipografía, estructura, componentes, mapa, copy y movimiento. Los valores están implementados en `css/style.css` → `:root` y en `js/app.js`.

---

## 1. Dirección visual

### 1.1. Sujeto, público y trabajo principal

- **Sujeto:** la cuenca del río Biobío y sus pisos vegetacionales, con las Especies de Interés para la Biodiversidad que la habitan.
- **Público:** profesionales de evaluación ambiental, estudiantes y cualquier persona que necesite entender el territorio rápido. No es un panel de analista experto ni una landing de producto.
- **Trabajo principal:** que el mapa se lea. Todo lo demás existe para explicarlo, filtrarlo o citarlo.

### 1.2. Concepto: hoja cartográfica

El visor se comporta como una **carta topográfica con su marginalia**. El chrome es tinta sobre papel: filetes de 1 px, sin tarjetas, sin radios decorativos, sin sombras de elevación. El croma se reserva a lo que es dato: los pisos vegetacionales, la rampa de los modelos y los puntos de registro.

Tres consecuencias, y casi todas consisten en **quitar**:

1. **Marco (neatline).** Un filete de 1 px separa el mapa del papel, a 8 px del borde del panel. Es el único ornamento y es funcional: delimita el dato.
2. **Marginalia reglada.** Los paneles laterales son bloques separados por filetes horizontales, no tarjetas. La jerarquía se expresa con la regla, el espacio y la tipografía, no con sombras.
3. **Espina altitudinal.** La leyenda de ecosistemas va ordenada de menor a mayor altitud y muestra cuántos pisos agrupa cada formación. El orden es información, no decoración.

### 1.3. Lo que este proyecto rechaza

- El trío **fondo crema + serif de alto contraste + acento terracota** como identidad. Aquí la terracota es color de dato (registros), nunca de marca ni de UI.
- Tarjetas idénticas con el mismo radio y la misma sombra suave.
- Etiquetas en mayúsculas con interletraje sobre cada título.
- Cadenas de metadatos unidas con punto medio.
- Animaciones de entrada por sección y transiciones de hover en cada bloque.
- Gradientes decorativos. El único gradiente del sitio es la rampa del dato.

**Palanca heredada.** La paleta base se hereda del portafolio (su `DESIGN.md`). Este proyecto puede divergir en tipografía, radios, sombras, estructura y componentes cuando el sujeto lo justifique; la razón queda escrita aquí y registrada en `desarrollo_log.md` (ver `AGENTS.md` §6).

---

## 2. Orden de autoridad

Cuando dos criterios chocan, gana el de más arriba:

1. **Accesibilidad** (contraste, foco, teclado, movimiento reducido).
2. **Integridad del dato** (que la leyenda diga lo que el mapa muestra).
3. **Legibilidad** (jerarquía, medida de línea, densidad).
4. **Vernacular del tema** (cartografía, taxonomía, ecología).
5. **Tokens de este documento.**
6. **Sugerencias de herramientas externas**, incluidas las skills del agente.

Una skill puede proponer una dirección estética; no puede sobrescribir los puntos 1 a 4. Si sugiere una paleta, una fuente o un layout distinto, se descarta o se adapta.

---

## 3. Antipatrones

Lista chequeable antes de publicar. Si algo de esta lista aparece, se corrige o se justifica por escrito.

| Antipatrón | Por qué |
| --- | --- |
| Radio uniforme y sombra suave en cada bloque | Convierte la interfaz en un kit de tarjetas genérico |
| Píldoras (`999px`) para botones y chips | El círculo se reserva a lo que el mapa usa como círculo: zoom y punto de registro |
| Eyebrow en mayúsculas con `letter-spacing` sobre cada título | Etiqueta decorativa; repite el título en otro registro |
| Dos avisos para el mismo mensaje (badge + franja) | Ruido; un mensaje, un lugar |
| Metadatos con `·` | Se lee como plantilla; usar coma o dos líneas |
| Sombras duras o `box-shadow` para simular elevación | El papel no flota; el único flotante es lo que ocluye el raster |
| Animación de entrada por sección | Movimiento que no responde a una acción del usuario |
| Iconos o ilustraciones decorativas | El sujeto ya tiene imagen: el mapa |
| Números de paso `01 / 02 / 03` sin secuencia real | Falsa estructura |

---

## 4. Paleta

El color es **dato**. El chrome es tinta y papel.

### 4.1. Tokens

| Token | Valor | Rol |
| --- | --- | --- |
| `--color-bg` | `#F2F4EE` | Papel de la página |
| `--color-surface` | `#FBFCF8` | Papel de paneles, encabezado y pie |
| `--color-ink` | `#16241B` | Tinta principal: texto, filetes de estructura, estado activo |
| `--color-ink-soft` | `#4A5A4D` | Tinta secundaria: notas, etiquetas, cifras |
| `--color-line` | `#D5DCCF` | Filete tenue: separadores dentro de un panel |
| `--color-rule` | `#B9C4B2` | Filete de estructura: bordes de panel, controles, marco del mapa |
| `--color-primary` | `#1E4D33` | Título del sitio, trazo de la cuenca, `accent-color` de casillas |
| `--color-accent` | `#7C9473` | Solo trazos no textuales (borde punteado de "ausente") |
| `--color-focus` | `#2F6B46` | Anillo de foco |
| `--color-band` | `#E1EADA` | Franja del aviso de versión demostrativa |
| `--color-map-bg` | `#E6ECDF` | Fondo del mapa |
| `--color-record` | `#B4532A` | Puntos de registro de especies |
| `--color-presence` | `#12806F` | Presencia potencial (capa binaria) |
| `--gradient-viridis` | 10 paradas, `#440154` → `#FDE725` | Rampa de los modelos, 0 a 1 y 0 a 5 |

### 4.2. Reglas de color

- **Ningún color de dato se usa en el chrome.** La terracota de los registros y el verde de presencia no aparecen en botones, badges ni títulos.
- **`--color-accent` nunca es color de texto.** Sobre `--color-bg` da 2.99:1, que no cumple AA. Existe solo para trazos no textuales.
- **La rampa viridis es del dato.** No se usa como decoración ni como fondo de bloques.

### 4.3. Contraste verificado

| Par | Ratio | Nivel |
| --- | --- | --- |
| `--color-ink` sobre `--color-bg` | 14.55:1 | AAA |
| `--color-ink` sobre `--color-surface` | 15.65:1 | AAA |
| `--color-ink-soft` sobre `--color-bg` | 6.62:1 | AA (texto normal) |
| `--color-ink-soft` sobre `--color-surface` | 7.12:1 | AAA |
| `--color-ink-soft` sobre `--color-band` | 5.94:1 | AA |
| `--color-primary` sobre `--color-surface` | 9.42:1 | AAA |
| Blanco sobre `--color-primary` | 9.70:1 | AAA |
| `--color-record` sobre `--color-map-bg` | 4.14:1 | Gráfico, > 3:1 |
| `--color-presence` sobre `--color-map-bg` | 4.01:1 | Gráfico, > 3:1 |

### 4.4. Paleta de ecosistemas

Categórica, asignada por formación y ordenada de menor a mayor altitud. Las dos últimas entradas quedan de reserva si aparecen formaciones nuevas.

| # | Formación | Color | Pisos |
| --- | --- | --- | --- |
| 1 | Bosque esclerofilo | `#C08A3A` | 2 |
| 2 | Bosque caducifolio | `#5F7430` | 12 |
| 3 | Bosque siempreverde | `#12492B` | 1 |
| 4 | Bosque resinoso | `#3A8580` | 3 |
| 5 | Matorral bajo de altitud | `#B08A9E` | 2 |
| 6 | Sin vegetación | `#B8BAAB` | 1 |
| — | Reserva | `#C49A5A`, `#A9C08F` | — |

**Por qué estos colores.** Se eligieron con una escalera de luminancia además de la separación de tono, para que sigan siendo distinguibles con deuteranopia o protanopia. En la simulación, el par más cercano (matorral / sin vegetación) mantiene una diferencia de 0,145 en RGB lineal, tres veces mayor que la paleta anterior (0,049). La métrica es gruesa y no reemplaza una revisión con simulador real, pero descarta el caso peor.

El orden altitudinal es una **decisión de diseño**, no un atributo de los datos: la fuente no trae cota. Se documenta aquí y en el comentario de `FORMATION_ORDER` en `js/app.js`.

---

## 5. Tipografía

| Rol | Stack | Token |
| --- | --- | --- |
| Títulos y nombres científicos | Iowan Old Style → Palatino → Georgia → serif | `--font-display` |
| Cuerpo, interfaz y cifras | system-ui → Segoe UI → Roboto → sans-serif | `--font-body` |

Sin fuentes web: el visor abre desde `file://` y debe funcionar sin conexión. La personalidad no viene de una familia descargada, sino de tres recursos:

1. **Cursiva taxonómica.** Los nombres científicos van en `--font-display` itálica (popup de registro, fichas futuras). Es convención de la disciplina, no adorno.
2. **Numerales tabulares.** Cifras de leyenda, contadores y etiquetas de escala con `font-variant-numeric: tabular-nums`, para que no bailen al actualizarse.
3. **Escala corta y declarada.** Cinco pasos, cada uno con un trabajo asignado.

| Token | Tamaño | Uso |
| --- | --- | --- |
| `--text-2xs` | 0.75rem | Cifras de leyenda, etiquetas de rampa, pie de página |
| `--text-sm` | 0.86rem | Controles, notas, leyendas, aviso de versión |
| `--text-base` | 1rem | Cuerpo y títulos de panel |
| `--text-lg` | 1.25rem | Piso vegetacional seleccionado, nombre científico en popup |
| `--text-xl` | 1.5rem | Título del sitio |

- `line-height`: 1.6 cuerpo, 1.45 notas, 1.15 títulos.
- Sin mayúsculas forzadas ni interletraje en etiquetas.
- Medida de línea en texto largo: 70 caracteres como máximo (fichas de especie, aviso).
- Ningún token sin uso.

---

## 6. Estructura y espaciado

| Token | Valor | Uso |
| --- | --- | --- |
| `--space-xs` | 0.5rem | Gaps mínimos, separación entre control y etiqueta |
| `--space-sm` | 1rem | Padding de barras y paneles, gaps |
| `--space-md` | 2rem | Padding horizontal de encabezado, aviso y pie |
| `--rule` | `1px solid var(--color-rule)` | Filete de estructura |
| `--radius-control` | 2px | Controles (botones, selects) |
| `--shadow-float` | `0 1px 2px rgba(22,36,27,.12)` | Solo elementos flotantes sobre el raster |
| `--header-height` | 4.75rem | Encabezado |
| `--sidebar-width` | 20rem | Barra lateral |
| `--map-inset` | 0.5rem | Margen del marco del mapa |

**Reglas.**

- **Radios:** `0` en estructura y paneles; `2px` en controles; círculo solo en los botones de zoom del mapa y en el punto de registro.
- **Sombras:** solo `--shadow-float`, y solo sobre el raster. Nada más flota.
- **Estructura vertical:** los paneles se separan con filete superior y `--space-sm` de aire. El primero de cada barra no lleva filete.
- **Layout:** grid de tres columnas (`barra izquierda · mapa · barra derecha`). El mapa es la columna flexible con `minmax(0, 1fr)`.
- **Barras plegables:** dos botones sobre el mapa (arriba a la izquierda) pliegan cada barra y devuelven su ancho al mapa. `aria-expanded` refleja el estado; si el foco estaba dentro de la barra que se oculta, pasa al botón.

---

## 7. Componentes

### Panel (`.panel`, `.panel-note`)
Bloque de la barra lateral. Filete superior, sin fondo propio ni radio. Título `h2` en serif a `--text-base`, color tinta. La nota (`--panel-note`) explica o advierte en `--text-sm`.

### Control de capas (`.layer-item`)
Casilla o radio nativo con `accent-color` primario. Las capas se muestran u ocultan con `visibility` de MapLibre, sin recargar el mapa.

### Transparencia (`.opacity-control`)
Deslizador que modifica `fill-opacity` solo del relleno de ecosistemas. El contorno de la cuenca no cambia.

### Leyenda de formaciones (`.legend-list`, `.swatch`, `.legend-count`)
Filas regladas con tres columnas: muestra de color (0.75 rem), nombre y número de pisos en `--text-2xs` tabular. El número se anuncia a lectores de pantalla como "N pisos vegetacionales"; la cifra visual queda `aria-hidden` para no duplicar.

### Leyenda de modelo (`.ramp`, `.ramp-bar`, `.ramp-labels`)
Barra viridis de 0.5 rem con la escala rotulada completa: `0 · 0,5 · 1` para distribución, `0 1 2 3 4 5` para riqueza. La barra lleva `role="img"` y `aria-label` con la descripción de la escala. La distinción entre una rampa continua y un conteo es el punto: misma paleta, escalas distintas, rótulos distintos.

### Selector (`.select-control`)
Etiqueta y `select` nativo a ancho completo. Se usa en mapa base, especie, criterio y piso vegetacional.

### Lista de pisos (`.select-control` en "Ecosistema seleccionado")
Selector con un `optgroup` por formación, en orden altitudinal, y los pisos alfabéticos dentro de cada grupo. Elige el ecosistema, lo resalta y ajusta la cámara. Existe para que la selección funcione con teclado, cosa que las capas vectoriales del mapa no ofrecen.

### Botones (`.button`, `.button-zoom`)
Rectangulares, filete de 1 px, `--radius-control`, fondo papel y texto tinta. Hover: relleno de tinta y texto papel. Los de zoom son circulares de 1.9 rem con `+` y `−`.

### Aviso de versión (`.demo-notice`)
Franja `--color-band` bajo el encabezado, texto `--text-sm`, sin borde punteado ni chip. Es el **único** lugar donde se declara el alcance demostrativo.

### Popup de registro (`.registro-popup`)
Nombre científico en serif itálica a `--text-lg`, seguido de filas etiqueta–valor en `--text-sm`. Se construye con `textContent`. El contenedor de MapLibre se normaliza a esquinas rectas, filete y sin sombra.

---

## 8. Mapa

- **Renderizado:** MapLibre GL JS con un estilo mínimo (`version: 8`) cuya capa `background` usa `--color-map-bg`.
- **Marco:** el contenedor tiene `--map-inset` de margen y una caja con filete `--color-rule`. Ese margen es el marco de la carta.
- **Mapa base (selector "Mapa base"):**
  - **Terreno** (por defecto): relieve sombreado de Esri (`World_Shaded_Relief`, máximo zoom 13).
  - **Satelital:** imágenes de Esri (`World_Imagery`, máximo zoom 19).
  - **Sin capa base:** solo el fondo `--color-map-bg`. Es el modo de lectura de la paleta categórica.
  - Teselas desde `server.arcgisonline.com`, sin clave. Requieren conexión; la atribución aparece cuando la capa está activa.
- **Coordenadas:** datos en WGS84 (EPSG:4326). Los GeoJSON de origen estaban en UTM 19S (EPSG:32719) y se reproyectaron una sola vez al generar los datos. El sistema de referencia se declara en el pie del sitio.
- **Encuadre inicial:** límites de la cuenca y los ecosistemas con 40 px de margen. "Restaurar vista" vuelve a ese encuadre.
- **Capas (de abajo arriba):**
  0. `base-terreno` y `base-satelite`: raster; solo una visible a la vez.
  1. `ecosistemas-relleno`: relleno por `formacion` (`match`), `fill-opacity` del deslizador (0.6 por defecto).
  2. `ecosistemas-borde`: línea de 0.7 px en `--color-ink` al 22 % de opacidad. Separa unidades sin competir con el relleno.
  3. `ecosistemas-seleccion`: línea de 2.5 px en `--color-ink`, filtrada por `codigo`.
  4. `modelo-potencial`: imagen (PNG en data URI) del mapa y la especie elegidos, opacidad 0.85. Una sola a la vez.
  5. `registros-puntos`: círculos de 3 px en `--color-record`, opacidad 0.85, borde de 0.5 px en `--color-surface`.
  6. `cuenca-linea`: trazo punteado de 2 px en `--color-primary`, arriba de todo.
- **Modelos potenciales (panel derecho):** tres capas excluyentes.
  - **Distribución potencial (0 a 1):** rampa viridis continua por píxel. Selector de especie.
  - **Presencia potencial (umbral 0,35):** binaria. Presente en `--color-presence`; ausente transparente, para que se vean los ecosistemas.
  - **Riqueza potencial:** suma de presencias de las 9 especies, rampa viridis de 0 a 5. Oculta el selector de especie.
  - Al cargar no hay capa de modelo: el primer frame es el territorio. La nota pide elegir una especie; el selector incluye "Ninguna".
  - Las imágenes son PNG RGBA en EPSG:4326 recortados a la cuenca; fuera de la cuenca el píxel es transparente.
  - La leyenda cambia con la capa: rampa rotulada 0–1, rampa rotulada 0–5 o dos muestras (presente / ausente).
  - Versión demostrativa: se excluyen las especies de ambiente marino o costero (*Balaenoptera borealis*, *Calidris canutus*).
- **Interacción:**
  - Arrastrar para desplazar y rueda para acercar (comportamiento nativo de MapLibre).
  - Botones `+`, `−` y "Restaurar vista".
  - Cursor `pointer` sobre ecosistemas y registros.
  - Clic en un ecosistema: resalta su contorno y llena el panel de selección. No actúa si hay un punto de registro debajo.
  - Clic en un punto: popup con especie, grupo, año, estado de conservación, origen y criterio EIB.
- **Registros:** solo los que caen dentro de la cuenca (recorte hecho al generar los datos). Filtro por criterio EIB (una especie aparece si cumple al menos uno de los criterios marcados) y por especie. El contador indica registros y especies mostrados.
- **Controles de MapLibre:** escala métrica y atribución compacta, ambos abajo a la derecha. Sin control de navegación ni brújula: los botones propios cubren esa función.
- **Compatibilidad:** sin WebGL, el contenedor muestra un mensaje que explica el problema y qué navegador usar.

---

## 9. Copy y microcopy

Las palabras son contenido de diseño, no relleno.

**Voz.** Español neutro de Chile, formal ("elija", "seleccione"), frases cortas, verbos en activo. Un elemento, un trabajo.

**Vocabulario controlado.**

| Se dice | No se dice |
| --- | --- |
| Piso vegetacional | Piso de vegetación, unidad de paisaje |
| Formación | Macrogrupo, macroformación |
| Registro | Observación, avistamiento |
| Distribución potencial | Idoneidad de hábitat |
| Presencia potencial (umbral 0,35) | Presencia, sin umbral |
| Riqueza potencial | Riqueza, a secas |
| Especie con modelo | Especie modelable |

**Cifras y unidades.** Miles con punto y decimales con coma (`7.595 registros`, `0,35`). Cifras con numerales tabulares cuando cambian por interacción.

**Botones y controles.** Etiqueta = efecto: "Restaurar vista", "Mostrar registros", "Filtrar por criterio EIB". Nada de "Enviar", "Aceptar" ni "Ver más".

**Estados vacíos.** Dicen qué falta y qué hacer: *"Elija un ecosistema en el mapa o en la lista para ver su piso, formación y código"*, *"Elija una especie para ver su mapa de distribución o de presencia potencial"*.

**Errores.** Qué pasó y cómo seguir, sin disculpas: *"Este navegador no puede mostrar el mapa porque no tiene WebGL disponible. Abra el visor en una versión reciente de Chrome, Edge o Firefox."*

**Alcance.** La versión demostrativa se declara una vez, en la franja, con las nueve especies y las dos exclusiones nombradas. No se repite en cada panel.

---

## 10. Estados interactivos

| Elemento | Hover | Foco | Activo / seleccionado |
| --- | --- | --- | --- |
| Botón | Relleno `--color-ink`, texto papel | Anillo `--color-focus` de 3 px | — |
| Casilla y deslizador | — | Anillo de foco | `accent-color` primario |
| Selector | — | Anillo de foco | — |
| Barra lateral plegada | — | Anillo en el botón | `aria-expanded="false"` y barra oculta |
| Ecosistema (mapa) | Cursor `pointer` | — | Contorno tinta de 2.5 px |
| Registro (mapa) | Cursor `pointer` | — | Popup |
| Mapa | Cursor de arrastre | — | — |

Los elementos deshabilitados usan `aria-disabled` y opacidad reducida; no se ocultan sin aviso.

---

## 11. Responsive

| Breakpoint | Cambios |
| --- | --- |
| `> 1024px` | Tres columnas. El mapa puede pasar de 640 px a 1.264 px de ancho plegando barras. |
| `≤ 1024px` | Una columna: **mapa primero** (60vh), después los paneles del territorio, después los de especies. Las barras no se pliegan; los botones de plegado se ocultan. Las barras pasan a fila con `wrap` y `align-items: flex-start`. |
| `≤ 640px` | Encabezado apilado, título a `--text-lg`, padding lateral reducido. |

Sin desborde horizontal en ningún ancho (verificado a 1440, 1280, 1024 y 390 px).

---

## 12. Accesibilidad

- Contraste AA o superior en todo el texto (ver §4.3). El acento musgo queda fuera del texto.
- Foco visible en todos los controles: anillo de 3 px con 2 px de separación.
- Enlace de salto al mapa.
- Landmarks: `header`, `aside`, `main`, `footer`; `role="region"` y `aria-label` en el mapa.
- **Selección de ecosistema con teclado:** la lista de pisos del panel izquierdo cumple esa función, porque MapLibre no ofrece navegación por teclado sobre capas vectoriales.
- Contadores y notas de estado con `aria-live="polite"`.
- Los grupos de casillas de criterio llevan `role="group"` y nombre accesible.
- `prefers-reduced-motion` respetado: sin transiciones de CSS y la cámara de MapLibre con `respectPrefersReducedMotion: true`.

**Pendiente.** Los puntos de registro no son enfocables con teclado; se resolverá con la tabla de registros (Fase 3 de `PLAN_PLATAFORMA.md`), que será el listado alternativo.

---

## 13. Movimiento

| Movimiento | Función | Reducción |
| --- | --- | --- |
| Transición de fondo de botón (0.2s) | Confirmar que el control responde | Se anula |
| Movimiento de cámara al elegir un piso | Mostrar dónde está lo seleccionado | `respectPrefersReducedMotion` |

No hay animaciones de entrada, parallax ni bucles. El mapa no se mueve solo.

---

## 14. Revisión antes de publicar

1. Capturas a 1440, 1024 y 390 px. Sin desborde horizontal ni solapamientos.
2. Pares de contraste recalculados si cambió algún token.
3. Recorrido completo con teclado: salto al mapa, barras plegables, controles, lista de pisos, popup.
4. `prefers-reduced-motion` activo: sin transiciones y sin movimiento de cámara.
5. Consola limpia: sin errores ni advertencias.
6. Cada cifra de la leyenda coincide con los datos cargados.
7. **Quitar un accesorio:** revisar qué se agregó y eliminar lo que no explique el territorio.
