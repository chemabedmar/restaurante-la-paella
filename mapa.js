// ============================================================
//  Restaurante La Paella — Mapa de contacto
//  ------------------------------------------------------------
//  Mapa propio (Leaflet + OpenStreetMap) que muestra SOLO el
//  restaurante y unos pocos lugares de referencia. Para añadir
//  o quitar referencias, edita la lista REFERENCIAS.
// ============================================================
(function () {
  var el = document.getElementById('mapa');
  if (!el || !window.L) return;

  var RESTAURANTE = { nombre: 'Restaurante La Paella', lat: 38.3905901, lng: -0.5162934 };
  var REFERENCIAS = [
    { nombre: 'Universidad de Alicante', lat: 38.3853, lng: -0.5137, lado: 'bottom' },
    { nombre: 'TRAM Sant Vicent del Raspeig', lat: 38.392037, lng: -0.51693, lado: 'left' },
    { nombre: 'Ayuntamiento', lat: 38.3955118, lng: -0.5222823, lado: 'top' },
    { nombre: 'Parque Lo Torrent', lat: 38.3940933, lng: -0.5118805, lado: 'top' },
    { nombre: 'Estación de tren Universidad', lat: 38.3841286, lng: -0.5284173, lado: 'right' }
  ];
  var COMO_LLEGAR = 'https://www.google.com/maps/dir/?api=1&destination=Restaurante+La+Paella&destination_place_id=ChIJm7Tg3682Yg0RYYbSY5gIsSc';

  var tactil = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  var map = L.map(el, {
    scrollWheelZoom: false,   // la rueda sigue moviendo la página
    dragging: !tactil,        // en móvil, un dedo desplaza la página
    minZoom: 13,
    maxZoom: 16,              // a más zoom el mapa base rotula otros negocios
    zoomControl: true,
    attributionControl: true
  });
  map.attributionControl.setPrefix(false);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 16,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  }).addTo(map);

  REFERENCIAS.forEach(function (p) {
    L.marker([p.lat, p.lng], {
      icon: L.divIcon({ className: 'mapa-ref', iconSize: [12, 12], iconAnchor: [6, 6] }),
      keyboard: false, interactive: false
    }).addTo(map).bindTooltip(p.nombre, { permanent: true, direction: p.lado, offset: [0, 0], className: 'mapa-ref-label' });
  });

  var pin = L.marker([RESTAURANTE.lat, RESTAURANTE.lng], {
    icon: L.divIcon({ className: 'mapa-pin', html: '<span></span>', iconSize: [34, 44], iconAnchor: [17, 42] }),
    zIndexOffset: 1000, title: RESTAURANTE.nombre, alt: RESTAURANTE.nombre
  }).addTo(map);
  pin.bindTooltip(RESTAURANTE.nombre, { permanent: true, direction: 'bottom', offset: [0, 6], className: 'mapa-pin-label' });
  pin.bindPopup('<strong>Restaurante La Paella</strong><br>Calle Portugal, 1<br>San Vicente del Raspeig<br><a href="' + COMO_LLEGAR + '" target="_blank" rel="noopener">Cómo llegar</a>');

  var puntos = REFERENCIAS.concat([RESTAURANTE]).map(function (p) { return [p.lat, p.lng]; });
  function encuadrar() { map.fitBounds(puntos, { padding: [56, 56], maxZoom: 15 }); }
  encuadrar();
  window.addEventListener('resize', function () { map.invalidateSize(); });
})();
