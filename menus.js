// Restaurante La Paella — Sección de menús (pestañas y cartel ampliado)
(function () {
  var sec = document.getElementById('menus');
  if (!sec) return;
  var tabs = [].slice.call(sec.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  function show(i, focus) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (focus) tabs[i].focus();
  }
  sec.classList.add('js-on');
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault(); e.stopPropagation();
        show((i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true);
      }
    });
  });
  var start = 0;
  if (location.hash) tabs.forEach(function (t, i) { if ('#' + t.getAttribute('aria-controls') === location.hash) start = i; });
  show(start);

  // Cartel ampliado
  var box = document.getElementById('menu-lightbox');
  if (!box || !box.showModal) return;
  var img = box.querySelector('img');
  sec.querySelectorAll('[data-menu-zoom]').forEach(function (b) {
    b.addEventListener('click', function () {
      var panel = b.closest('.menu-panel'), src = panel.querySelector('.menu-poster img');
      img.src = b.getAttribute('data-menu-zoom'); img.alt = src ? src.alt : '';
      box.showModal();
    });
  });
  box.addEventListener('click', function (e) { if (e.target !== img) box.close(); });
})();
