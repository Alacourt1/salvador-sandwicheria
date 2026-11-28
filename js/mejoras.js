/* ═══ MEJORAS VISUALES (nov 2026): botones del inicio, contador de
   ofertas, precio protagonista en las tarjetas y año del pie.
   Solo agrega o reacomoda elementos; no cambia datos ni pedidos. ═══ */
(() => {
  const WA = document.querySelector('a[href*="wa.me"]')?.href || 'https://wa.me/5492215376246';
  const precio = (s) => { const m = s.match(/\$\s?([\d.]+)/); return m ? parseInt(m[1].replace(/\./g, ''), 10) : null; };
  const formato = (n) => '$' + n.toLocaleString('es-AR');

  function inicio() {
    const sub = document.querySelector('#hero .hero-sub');
    if (!sub || document.querySelector('.mj-ctas')) return;
    const ctas = document.createElement('div');
    ctas.className = 'mj-ctas';
    ctas.innerHTML = '<a class="mj-btn mj-btn--menu" href="#catsSection">Ver el menú</a>'
      + `<a class="mj-btn mj-btn--wa" href="${WA}" target="_blank" rel="noopener">WhatsApp</a>`;
    const info = document.createElement('div');
    info.className = 'mj-info';
    info.textContent = '🛵 Delivery · 🏪 Retiro en local · 💬 WhatsApp';
    sub.after(ctas, info);
  }

  function ofertas() {
    const titulo = document.querySelector('.promociones-title');
    if (!titulo || titulo.parentElement.classList.contains('mj-ofertas-head')) return;
    const reloj = [...document.querySelectorAll('body *')]
      .find(e => /Termina en/.test(e.textContent) && e.children.length <= 3 && e.offsetHeight > 0 && e.offsetHeight < 80);
    if (!reloj) return;
    const fila = document.createElement('div');
    fila.className = 'mj-ofertas-head';
    titulo.before(fila);
    fila.append(titulo, reloj);
    reloj.classList.add('mj-reloj');
  }

  function tarjetas() {
    document.querySelectorAll('#menu-container .producto:not([data-mj])').forEach(p => {
      p.dataset.mj = '1';
      const wrap = p.querySelector('.prod-precio-wrap');
      if (!wrap) return;
      const lineas = [...wrap.querySelectorAll('.prod-precio-docena, .prod-precio-promo, .prod-precio-final')];
      const valores = lineas.map(l => precio(l.textContent)).filter(Boolean);
      if (!valores.length) return;
      const packs = lineas.map(l => (l.textContent.match(/x\s?(\d+)/i) || [])[1]).filter(Boolean);
      const bloque = document.createElement('div');
      bloque.innerHTML = `<div class="mj-precio"><small>${valores.length > 1 ? 'Desde' : 'Precio'}</small>${formato(Math.min(...valores))}</div>`
        + (packs.length ? `<div class="mj-packs">${packs.map(n => `<span>x${n}</span>`).join('')}</div>` : '');
      wrap.style.display = 'none';
      wrap.after(bloque);
    });
  }

  function pie() {
    const pie = document.querySelector('.site-footer');
    if (!pie || pie.dataset.mj) return;
    pie.dataset.mj = '1';
    const anio = String(new Date().getFullYear());
    const w = document.createTreeWalker(pie, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) w.currentNode.nodeValue = w.currentNode.nodeValue.replace(/©\s*20\d\d/, '© ' + anio);
  }

  // Carga suave: mientras la foto baja se ve un brillo; al llegar aparece
  // con un fundido. Si falla, se quita el estado de carga.
  const FOTOS_LOCALES = {
    'https://i.ibb.co/3y2Dscxp/IMG-20251125-WA5347.jpg': './img/productos/salvador-3y2Dscxp.webp',
  };
  function fotos() {
    document.querySelectorAll('#menu-container .prod-thumb img, .promo-card-img img').forEach(img => {
      if (img.dataset.mjFoto) return;
      img.dataset.mjFoto = '1';
      // Fotos ya achicadas y guardadas en la web (img/productos). Si una
      // falta, vuelve sola a la original.
      const local = FOTOS_LOCALES[img.getAttribute('src')];
      if (local) {
        const original = img.getAttribute('src');
        img.addEventListener('error', () => { if (img.getAttribute('src') !== original) img.src = original; }, { once: true });
        img.src = local;
      }
      img.decoding = 'async';
      if (img.complete && img.naturalWidth) return;
      img.classList.add('mj-cargando');
      const listo = () => img.classList.remove('mj-cargando');
      img.addEventListener('load', listo, { once: true });
      img.addEventListener('error', listo, { once: true });
    });
  }

  // Logo propio: triángulo de miga en neón (reemplaza el emoji de respaldo).
  function logo() {
    const caja = document.querySelector('.pub-logo-img-fallback');
    if (!caja || caja.classList.contains('mj-logo')) return;
    caja.classList.add('mj-logo');
    caja.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="mjG" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#ff0088"/><stop offset="1" stop-color="#00e5ff"/></linearGradient></defs>'
      + '<path d="M32 8 L57 53 H7 Z" fill="none" stroke="url(#mjG)" stroke-width="4.5" stroke-linejoin="round"/>'
      + '<path d="M32 23 L45.5 46 H18.5 Z" fill="none" stroke="#ffc300" stroke-width="3" stroke-linejoin="round"/>'
      + '<path d="M24.5 40 H39.5" stroke="#00e5ff" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  let pendiente = false;
  const aplicar = () => {
    pendiente = false;
    try { logo(); inicio(); ofertas(); tarjetas(); fotos(); pie(); } catch (e) { console.warn('mejoras:', e); }
  };
  aplicar();
  new MutationObserver(() => { if (!pendiente) { pendiente = true; requestAnimationFrame(aplicar); } })
    .observe(document.body, { childList: true, subtree: true });
})();
