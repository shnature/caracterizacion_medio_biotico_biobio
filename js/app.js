/* Visor EIB: mapa base con límite de la cuenca y ecosistemas.
   Render con MapLibre GL (vendorizado en vendor/maplibre-gl). Datos en EPSG:4326. */
(function () {
  "use strict";

  var VIEW_PADDING_PX = 40;
  var DEFAULT_FORMACION_COLOR = "#C9CCBE";

  /* Orden de las formaciones de menor a mayor altitud. Es una decisión de diseño
     documentada en DESIGN.md §8, no un atributo de los datos: la fuente no trae cota. */
  var FORMATION_ORDER = [
    "Bosque esclerofilo",
    "Bosque caducifolio",
    "Bosque siempreverde",
    "Bosque resinoso",
    "Matorral bajo de altitud",
    "Sin vegetación"
  ];

  /* Rampa categórica en el mismo orden: del secano cálido al roquedo de altura.
     Los seis colores se eligieron con escalera de luminancia para que sigan siendo
     distinguibles con deuteranopia o protanopia (DESIGN.md §4).
     Las dos últimas entradas quedan de reserva si aparecen formaciones nuevas. */
  var PALETTE = ["#C08A3A", "#5F7430", "#12492B", "#3A8580", "#B08A9E", "#B8BAAB", "#C49A5A", "#A9C08F"];
  var ECOSYSTEM_LAYERS = ["ecosistemas-relleno", "ecosistemas-borde", "ecosistemas-seleccion"];
  var REGISTROS_LAYER = "registros-puntos";
  var MODELO_SOURCE = "modelo-potencial";
  var MODELO_LAYER = "modelo-potencial";
  var CRITERIA_LABELS = {
    amenazada: "Amenazada",
    endemica: "Endémica",
    singular: "Singular",
    restringida: "Distribución restringida",
    cultural: "Valor cultural o emblemático"
  };
  var BASEMAPS = [
    {
      id: "terreno",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
      maxzoom: 13,
      attribution: "Relieve: Esri, USGS, NOAA"
    },
    {
      id: "satelite",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      maxzoom: 19,
      attribution: "Imágenes: Esri, Maxar, Earthstar Geographics"
    }
  ];

  var map;
  var initialBounds;
  var ecosistemasPorCodigo = {};
  var ecosistemaBbox = {};

  function init() {
    var container = document.getElementById("mapa-canvas");

    bindSidebarToggles();

    if (!window.maplibregl || !supportsWebGL()) {
      container.appendChild(createElement("p", "map-message", "Este navegador no puede mostrar el mapa porque no tiene WebGL disponible. Abra el visor en una versión reciente de Chrome, Edge o Firefox."));
      return;
    }

    var cuencaData = window.EIB_CUENCA;
    var ecosistemasData = window.EIB_ECOSISTEMAS;
    initialBounds = computeBounds(cuencaData.features.concat(ecosistemasData.features));

    map = new maplibregl.Map({
      container: "mapa-canvas",
      style: buildStyle(),
      bounds: initialBounds,
      fitBoundsOptions: { padding: VIEW_PADDING_PX },
      attributionControl: {
        compact: true,
        customAttribution: "Ecosistemas: Luebert y Pliscoff"
      },
      respectPrefersReducedMotion: true
    });

    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-right");

    map.on("load", function () {
      var colors = buildFormacionColors(ecosistemasData.features);
      addBasemaps();
      addLayers(cuencaData, ecosistemasData, colors);
      addRegistros();
      buildModeloControl();
      buildLegend(colors, ecosistemasData.features);
      buildEcosistemaControl(ecosistemasData.features, colors);
      bindBasemapControls();
      bindLayerControls();
      bindRegistrosControls();
      updateRegistrosFilter();
    });

    bindMapControls();
  }

  /* Estilo mínimo: solo fondo. Sin capas base remotas (ver DESIGN.md §7). */
  function buildStyle() {
    return {
      version: 8,
      sources: {},
      layers: [{
        id: "fondo",
        type: "background",
        paint: { "background-color": cssVar("--color-map-bg") }
      }]
    };
  }

  /* Capas base raster (teselas remotas). Se añaden antes de los ecosistemas. */
  function addBasemaps() {
    BASEMAPS.forEach(function (basemap) {
      map.addSource("base-" + basemap.id, {
        type: "raster",
        tiles: [basemap.url],
        tileSize: 256,
        maxzoom: basemap.maxzoom,
        attribution: basemap.attribution
      });
      map.addLayer({
        id: "base-" + basemap.id,
        type: "raster",
        source: "base-" + basemap.id,
        layout: { visibility: "none" }
      });
    });
    setBasemap(getSelectedBasemap());
  }

  function getSelectedBasemap() {
    return document.querySelector('input[name="mapa-base"]:checked').value;
  }

  function setBasemap(selectedId) {
    BASEMAPS.forEach(function (basemap) {
      map.setLayoutProperty("base-" + basemap.id, "visibility", basemap.id === selectedId ? "visible" : "none");
    });
  }

  function addLayers(cuencaData, ecosistemasData, colors) {
    var opacity = Number(document.getElementById("opacidad-ecosistemas").value);

    map.addSource("ecosistemas", { type: "geojson", data: ecosistemasData });
    map.addLayer({
      id: "ecosistemas-relleno",
      type: "fill",
      source: "ecosistemas",
      paint: {
        "fill-color": buildColorExpression(colors),
        "fill-opacity": opacity
      }
    });
    map.addLayer({
      id: "ecosistemas-borde",
      type: "line",
      source: "ecosistemas",
      paint: {
        "line-color": cssVar("--color-ink"),
        "line-width": 0.7,
        "line-opacity": 0.22
      }
    });
    map.addLayer({
      id: "ecosistemas-seleccion",
      type: "line",
      source: "ecosistemas",
      filter: ["==", ["get", "codigo"], ""],
      paint: { "line-color": cssVar("--color-ink"), "line-width": 2.5 }
    });

    map.addSource("cuenca", { type: "geojson", data: cuencaData });
    map.addLayer({
      id: "cuenca-linea",
      type: "line",
      source: "cuenca",
      paint: {
        "line-color": cssVar("--color-primary"),
        "line-width": 2,
        "line-dasharray": [4, 2]
      }
    });

    map.on("click", "ecosistemas-relleno", onEcosystemClick);
    map.on("mouseenter", "ecosistemas-relleno", function () {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", "ecosistemas-relleno", function () {
      map.getCanvas().style.cursor = "";
    });
  }

  /* Registros de especies EIB. Los datos llegan como arreglos compactos; aquí se arma el GeoJSON. */
  function addRegistros() {
    var tablas = window.EIB_TABLAS;
    var features = window.EIB_REGISTROS.map(function (r) {
      return {
        type: "Feature",
        properties: { s: r[0], y: r[1], e: r[2], o: r[3] },
        geometry: { type: "Point", coordinates: [r[4], r[5]] }
      };
    });

    map.addSource("registros", {
      type: "geojson",
      data: { type: "FeatureCollection", features: features }
    });
    map.addLayer({
      id: REGISTROS_LAYER,
      type: "circle",
      source: "registros",
      paint: {
        "circle-radius": 3,
        "circle-color": cssVar("--color-record"),
        "circle-opacity": 0.85,
        "circle-stroke-color": cssVar("--color-surface"),
        "circle-stroke-width": 0.5
      }
    }, "cuenca-linea");

    map.on("click", REGISTROS_LAYER, function (event) {
      showRegistroPopup(event, tablas);
    });
    map.on("mouseenter", REGISTROS_LAYER, function () {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", REGISTROS_LAYER, function () {
      map.getCanvas().style.cursor = "";
    });
  }

  /* Modelos potenciales. Cada imagen es un PNG (data URI) en EPSG:4326; solo se agrega la que corresponde al mapa y la especie elegidos. */
  var MODELO_NOTAS = {
    distribucion: "Valor por celda entre 0 y 1. Solo las 9 especies modeladas tienen mapa en la versión demostrativa.",
    presencia: "Presencia potencial si el valor de la celda supera 0,35; ausencia en otro caso.",
    riqueza: "Número de especies modeladas con presencia potencial en cada celda (0 a 5). No depende de la especie elegida."
  };

  function buildModeloControl() {
    var select = document.getElementById("especie-distribucion");
    var ninguna = createElement("option", null, "Ninguna");
    ninguna.value = "";
    select.appendChild(ninguna);

    window.DISTRIBUCION_POTENCIAL.forEach(function (especie, i) {
      var option = createElement("option", null, especie.nombre);
      option.value = String(i);
      select.appendChild(option);
    });

    select.value = "";
    select.addEventListener("change", updateModelo);
    document.querySelectorAll('input[name="tipo-modelo"]').forEach(function (radio) {
      radio.addEventListener("change", updateModelo);
    });
    updateModelo();
  }

  function getSelectedModelo() {
    return document.querySelector('input[name="tipo-modelo"]:checked').value;
  }

  function updateModelo() {
    var tipo = getSelectedModelo();
    var esRiqueza = tipo === "riqueza";
    var valor = document.getElementById("especie-distribucion").value;
    var sinEspecie = !esRiqueza && valor === "";

    document.getElementById("control-especie-modelo").classList.toggle("is-hidden", esRiqueza);
    setText("nota-modelo", sinEspecie ? "Elija una especie para ver su mapa de distribución o de presencia potencial." : MODELO_NOTAS[tipo]);
    buildLeyendaModelo(sinEspecie ? null : tipo);
    showModelo(tipo, valor);
  }

  function showModelo(tipo, value) {
    if (map.getLayer(MODELO_LAYER)) map.removeLayer(MODELO_LAYER);
    if (map.getSource(MODELO_SOURCE)) map.removeSource(MODELO_SOURCE);

    var imagen;
    if (tipo === "riqueza") {
      imagen = window.RIQUEZA_POTENCIAL;
    } else {
      if (value === "") return;
      var lista = tipo === "presencia" ? window.PRESENCIA_POTENCIAL : window.DISTRIBUCION_POTENCIAL;
      imagen = lista[Number(value)];
    }

    map.addSource(MODELO_SOURCE, {
      type: "image",
      url: imagen.imagen,
      coordinates: imagen.coordenadas
    });
    map.addLayer({
      id: MODELO_LAYER,
      type: "raster",
      source: MODELO_SOURCE,
      paint: { "raster-opacity": 0.85 }
    }, REGISTROS_LAYER);
  }

  /* Leyenda del modelo. La escala va rotulada con sus valores para que no se
     confunda la rampa continua (0 a 1) con el conteo de especies (0 a 5). */
  var MODELO_ESCALAS = {
    distribucion: { labels: ["0", "0,5", "1"], descripcion: "Distribución potencial por celda, de 0 a 1" },
    riqueza: { labels: ["0", "1", "2", "3", "4", "5"], descripcion: "Riqueza potencial: especies por celda, de 0 a 5" }
  };

  function buildLeyendaModelo(tipo) {
    var contenedor = document.getElementById("leyenda-modelo");
    contenedor.textContent = "";
    if (!tipo) return;

    if (tipo === "presencia") {
      var fila = createElement("ul", "legend-list");
      fila.appendChild(buildLegendRow("swatch swatch--presence", "Presente"));
      fila.appendChild(buildLegendRow("swatch swatch--absence", "Ausente (sin color)"));
      contenedor.appendChild(fila);
      return;
    }

    var escala = MODELO_ESCALAS[tipo];
    var bloque = createElement("div", "ramp");

    var barra = createElement("div", "ramp-bar");
    barra.setAttribute("role", "img");
    barra.setAttribute("aria-label", escala.descripcion);

    var etiquetas = createElement("div", "ramp-labels");
    etiquetas.setAttribute("aria-hidden", "true");
    escala.labels.forEach(function (label) {
      etiquetas.appendChild(createElement("span", null, label));
    });

    bloque.appendChild(barra);
    bloque.appendChild(etiquetas);
    contenedor.appendChild(bloque);
  }

  function buildLegendRow(swatchClass, text) {
    var item = createElement("li");
    var swatch = createElement("span", swatchClass);
    swatch.setAttribute("aria-hidden", "true");
    item.appendChild(swatch);
    item.appendChild(createElement("span", "legend-name", text));
    return item;
  }

  function getSelectedCriteria() {
    return Array.prototype.map.call(
      document.querySelectorAll('input[name="criterio"]:checked'),
      function (input) { return input.value; }
    );
  }

  /* Muestra las especies que cumplen al menos uno de los criterios seleccionados y, si hay una especie elegida, solo esa. */
  function updateRegistrosFilter() {
    var selected = getSelectedCriteria();
    var seleccion = document.getElementById("especie-registros").value;
    var ids = [];
    var registros = 0;
    var especies = 0;

    window.EIB_ESPECIES.forEach(function (especie, i) {
      if (seleccion !== "" && Number(seleccion) !== i) return;
      var cumple = especie.criterios.some(function (c) { return selected.indexOf(c) !== -1; });
      if (!cumple) return;
      ids.push(i);
      registros += especie.registros;
      if (especie.registros > 0) especies++;
    });

    map.setFilter(REGISTROS_LAYER, ["in", ["get", "s"], ["literal", ids]]);
    setText(
      "contador-registros",
      registros.toLocaleString("es-CL") + (registros === 1 ? " registro" : " registros") +
        ", " + especies + (especies === 1 ? " especie" : " especies")
    );
  }

  function showRegistroPopup(event, tablas) {
    var properties = event.features[0].properties;
    var especie = window.EIB_ESPECIES[properties.s];
    var content = createElement("div", "registro-popup");

    content.appendChild(createElement("strong", null, especie.nombre));
    appendRow(content, "Grupo", especie.grupo || "—");
    appendRow(content, "Año", properties.y !== null && properties.y !== undefined ? String(properties.y) : "—");
    appendRow(content, "Estado de conservación", tablas.estados[properties.e] || "—");
    appendRow(content, "Origen", tablas.origenes[properties.o] || "sin clasificar");
    appendRow(content, "Criterio EIB", especie.criterios.map(function (c) { return CRITERIA_LABELS[c]; }).join(", "));

    new maplibregl.Popup({ maxWidth: "280px" })
      .setLngLat(event.lngLat)
      .setDOMContent(content)
      .addTo(map);
  }

  function appendRow(parent, label, value) {
    var row = createElement("p");
    row.appendChild(createElement("span", null, label + ": "));
    row.appendChild(document.createTextNode(value));
    parent.appendChild(row);
  }

  function buildColorExpression(colors) {
    var expression = ["match", ["get", "formacion"]];
    Object.keys(colors).forEach(function (name) {
      expression.push(name, colors[name]);
    });
    expression.push(DEFAULT_FORMACION_COLOR);
    return expression;
  }

  /* Datos */

  function forEachPosition(coordinates, callback) {
    if (typeof coordinates[0] === "number") {
      callback(coordinates);
      return;
    }
    coordinates.forEach(function (child) {
      forEachPosition(child, callback);
    });
  }

  /* Devuelve [[minLon, minLat], [maxLon, maxLat]]. */
  function computeBounds(features) {
    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;

    features.forEach(function (feature) {
      forEachPosition(feature.geometry.coordinates, function (p) {
        minX = Math.min(minX, p[0]);
        maxX = Math.max(maxX, p[0]);
        minY = Math.min(minY, p[1]);
        maxY = Math.max(maxY, p[1]);
      });
    });

    return [[minX, minY], [maxX, maxY]];
  }

  function buildFormacionColors(features) {
    var present = [];
    features.forEach(function (f) {
      if (present.indexOf(f.properties.formacion) === -1) present.push(f.properties.formacion);
    });

    var ordered = FORMATION_ORDER.filter(function (name) {
      return present.indexOf(name) !== -1;
    }).concat(present.filter(function (name) {
      return FORMATION_ORDER.indexOf(name) === -1;
    }).sort());

    var colors = {};
    ordered.forEach(function (name, i) {
      colors[name] = PALETTE[i % PALETTE.length];
    });
    return colors;
  }

  /* Leyenda: formaciones en orden altitudinal, con el número de pisos que agrupa cada una. */

  function buildLegend(colors, features) {
    var list = document.getElementById("leyenda-ecosistemas");
    var counts = {};

    features.forEach(function (f) {
      counts[f.properties.formacion] = (counts[f.properties.formacion] || 0) + 1;
    });

    Object.keys(colors).forEach(function (name) {
      var total = counts[name] || 0;
      var item = createElement("li");

      var swatch = createElement("span", "swatch");
      swatch.style.background = colors[name];
      swatch.setAttribute("aria-hidden", "true");
      item.appendChild(swatch);

      var label = createElement("span", "legend-name", name);
      label.appendChild(createElement("span", "sr-only", ", " + total + (total === 1 ? " piso vegetacional" : " pisos vegetacionales")));
      item.appendChild(label);

      var count = createElement("span", "legend-count", String(total));
      count.setAttribute("aria-hidden", "true");
      item.appendChild(count);

      list.appendChild(item);
    });
  }

  /* Selección de ecosistema: por clic en el mapa o por la lista de pisos.
     La lista existe para que la selección funcione con teclado (DESIGN.md §12). */

  function buildEcosistemaControl(features, colors) {
    var select = document.getElementById("selector-ecosistema");
    var ninguno = createElement("option", null, "Ninguno");
    ninguno.value = "";
    select.appendChild(ninguno);

    Object.keys(colors).forEach(function (formacion) {
      var group = document.createElement("optgroup");
      group.label = formacion;

      features
        .filter(function (f) { return f.properties.formacion === formacion; })
        .sort(function (a, b) { return a.properties.piso.localeCompare(b.properties.piso, "es"); })
        .forEach(function (f) {
          var option = createElement("option", null, f.properties.piso);
          option.value = f.properties.codigo;
          group.appendChild(option);
          ecosistemasPorCodigo[f.properties.codigo] = f;
          ecosistemaBbox[f.properties.codigo] = computeBounds([f]);
        });

      select.appendChild(group);
    });

    select.addEventListener("change", function () {
      selectEcosistema(select.value, true);
    });
  }

  function selectEcosistema(codigo, zoom) {
    map.setFilter("ecosistemas-seleccion", ["==", ["get", "codigo"], codigo || ""]);

    var select = document.getElementById("selector-ecosistema");
    if (select.value !== codigo) select.value = codigo;

    var feature = codigo ? ecosistemasPorCodigo[codigo] : null;
    var vacia = document.getElementById("info-vacia");
    var ficha = document.getElementById("info-ecosistema");

    if (!feature) {
      vacia.classList.remove("is-hidden");
      ficha.classList.add("is-hidden");
      return;
    }

    setText("info-nombre", feature.properties.piso);
    setText("info-formacion", feature.properties.formacion);
    setText("info-codigo", feature.properties.codigo);
    vacia.classList.add("is-hidden");
    ficha.classList.remove("is-hidden");

    if (zoom) {
      map.fitBounds(ecosistemaBbox[codigo], { padding: 64, maxZoom: 11 });
    }
  }

  function onEcosystemClick(event) {
    if (map.queryRenderedFeatures(event.point, { layers: [REGISTROS_LAYER] }).length) return;
    selectEcosistema(event.features[0].properties.codigo, false);
  }

  /* Controles */

  function bindBasemapControls() {
    document.querySelectorAll('input[name="mapa-base"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        setBasemap(radio.value);
      });
    });
  }

  function bindRegistrosControls() {
    buildEspecieRegistrosControl();
    document.querySelectorAll('input[name="criterio"]').forEach(function (checkbox) {
      checkbox.addEventListener("change", updateRegistrosFilter);
    });
    document.getElementById("especie-registros").addEventListener("change", updateRegistrosFilter);
  }

  /* Opciones: "Todas las especies" y las especies con al menos un registro en la cuenca. */
  function buildEspecieRegistrosControl() {
    var select = document.getElementById("especie-registros");
    var todas = createElement("option", null, "Todas las especies");
    todas.value = "";
    select.appendChild(todas);

    window.EIB_ESPECIES.forEach(function (especie, i) {
      if (especie.registros === 0) return;
      var option = createElement("option", null, especie.nombre);
      option.value = String(i);
      select.appendChild(option);
    });
  }

  function bindLayerControls() {
    bindToggle("capa-cuenca", ["cuenca-linea"]);
    bindToggle("capa-ecosistemas", ECOSYSTEM_LAYERS);
    bindToggle("capa-registros", [REGISTROS_LAYER]);

    var slider = document.getElementById("opacidad-ecosistemas");
    slider.addEventListener("input", function () {
      map.setPaintProperty("ecosistemas-relleno", "fill-opacity", Number(slider.value));
    });
  }

  function bindToggle(checkboxId, layerIds) {
    var checkbox = document.getElementById(checkboxId);

    checkbox.addEventListener("change", function () {
      var visibility = checkbox.checked ? "visible" : "none";
      layerIds.forEach(function (id) {
        map.setLayoutProperty(id, "visibility", visibility);
      });
    });
  }

  function bindMapControls() {
    document.getElementById("zoom-in").addEventListener("click", function () {
      map.zoomIn();
    });
    document.getElementById("zoom-out").addEventListener("click", function () {
      map.zoomOut();
    });
    document.getElementById("restaurar-vista").addEventListener("click", function () {
      map.fitBounds(initialBounds, { padding: VIEW_PADDING_PX });
    });
  }

  /* Plegado de las barras laterales. Devuelve ancho al mapa sin perder los controles.
     Si el foco estaba dentro de la barra que se oculta, pasa al botón. */
  function bindSidebarToggles() {
    [
      { boton: "toggle-territorio", clase: "is-collapsed-left", barra: "sidebar-territorio" },
      { boton: "toggle-especies", clase: "is-collapsed-right", barra: "sidebar-especies" }
    ].forEach(function (par) {
      var button = document.getElementById(par.boton);
      var layout = document.getElementById("app-layout");
      var sidebar = document.getElementById(par.barra);

      button.addEventListener("click", function () {
        var collapsed = layout.classList.toggle(par.clase);
        button.setAttribute("aria-expanded", collapsed ? "false" : "true");
        if (collapsed && sidebar.contains(document.activeElement)) button.focus();
      });
    });
  }

  /* Utilidades */

  function supportsWebGL() {
    var canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function createElement(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
