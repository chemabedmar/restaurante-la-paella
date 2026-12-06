// ============================================================
//  Restaurante La Paella — Módulo de reseñas
//  ------------------------------------------------------------
//  - Toma las reseñas de window.LP_REVIEWS (reviews-data.js),
//    que ya vienen ordenadas de la más reciente a la más antigua
//  - Destaca SOLO las de 5 estrellas
//  - Muestra el nombre y un extracto, nada más
//  - Añade las reseñas y la nota real de Google a los datos
//    estructurados (Schema.org) del restaurante
// ============================================================

(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const data = (window.LP_REVIEWS || []).filter(r => Number(r.rating) === 5 && r.text);
  const rating = window.LP_RATING;

  // ---------- 1. Render visual ----------
  const grid = document.querySelector('[data-reviews-grid]');
  if (grid && data.length) {
    const MAX = Number(grid.getAttribute('data-reviews-max')) || data.length;
    grid.innerHTML = data.slice(0, MAX).map(r => `<article class="review reveal in">
        <div class="stars" aria-label="5 de 5 estrellas">★★★★★</div>
        <blockquote>“${esc(r.text)}”</blockquote>
        <div class="who"><strong>${esc(r.author)}</strong>${r.when ? esc(r.when) : ''}</div>
      </article>`).join('');
  }
  const meta = document.querySelector('[data-reviews-rating]');
  if (meta && rating) {
    const target = meta.querySelector('a') || meta;
    target.textContent = String(rating.value).replace('.', ',') + ' de 5 · ' + String(rating.count).replace(/\B(?=(\d{3})+$)/g, '.') + ' reseñas en Google';
  }

  // ---------- 2. Datos estructurados (SEO + IA) ----------
  document.querySelectorAll('script[type="application/ld+json"]').forEach(node => {
    let json;
    try { json = JSON.parse(node.textContent); } catch (e) { return; }
    const isBiz = json && (json["@type"] === "Restaurant" || json["@type"] === "LocalBusiness");
    if (!isBiz) return;
    if (rating) {
      json.aggregateRating = { "@type": "AggregateRating", "ratingValue": rating.value, "reviewCount": rating.count, "bestRating": 5 };
    }
    if (data.length) {
      json.review = data.map(r => ({
        "@type": "Review",
        "author": { "@type": "Person", "name": r.author },
        "reviewRating": { "@type": "Rating", "ratingValue": 5, "bestRating": 5 },
        "reviewBody": r.text
      }));
    }
    node.textContent = JSON.stringify(json, null, 2);
  });
})();
