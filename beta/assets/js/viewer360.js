/* =========================================================
   GIH AUTOS — visualizador 360° (fase 2 do projeto 3D)
   ---------------------------------------------------------
   Recebe uma sequência de fotos tiradas em volta do carro
   (ex.: 24 ou 36 fotos, sempre no mesmo sentido) e deixa o
   cliente girar o carro arrastando o dedo ou o mouse.
   Veja 3d/LEIA-ME.md para o plano completo (fases 2 e 3).
   ========================================================= */
(function () {
  'use strict';

  /**
   * @param {HTMLElement} el     contêiner (.v360)
   * @param {string[]} frames    URLs das fotos, em ordem de giro
   * @param {object} [opts]      { sensitivity: px por quadro, autoplay: bool }
   * @returns {{destroy:Function}|null}
   */
  function mount(el, frames, opts) {
    if (!el || !frames || frames.length < 2) return null;
    opts = Object.assign({ sensitivity: 9, autoplay: true }, opts);

    const img = document.createElement('img');
    img.alt = 'Carro em 360 graus. Arraste para girar.';
    img.draggable = false;
    el.prepend(img);

    // pré-carrega todos os quadros
    const cache = frames.map(src => { const i = new Image(); i.src = src; return i; });
    let idx = 0, startX = 0, startIdx = 0, dragging = false, vel = 0, lastX = 0, lastT = 0, raf = 0;

    const show = n => { idx = ((Math.round(n) % frames.length) + frames.length) % frames.length; img.src = cache[idx].src; };
    show(0);

    function down(e) {
      dragging = true; el.classList.add('drag', 'used');
      startX = lastX = e.clientX; startIdx = idx; lastT = performance.now(); vel = 0;
      cancelAnimationFrame(raf);
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
    }
    function move(e) {
      if (!dragging) return;
      const now = performance.now();
      vel = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now;
      show(startIdx - (e.clientX - startX) / opts.sensitivity);
    }
    function up() {
      if (!dragging) return;
      dragging = false; el.classList.remove('drag');
      // inércia
      let v = -vel * 16 / opts.sensitivity, pos = idx;
      const step = () => { if (Math.abs(v) < 0.05) return; pos += v; v *= 0.92; show(pos); raf = requestAnimationFrame(step); };
      step();
    }
    function key(e) {
      if (e.key === 'ArrowLeft') { show(idx - 1); el.classList.add('used'); }
      if (e.key === 'ArrowRight') { show(idx + 1); el.classList.add('used'); }
    }

    el.tabIndex = 0;
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    el.addEventListener('keydown', key);

    // giro de apresentação (uma volta)
    if (opts.autoplay && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let n = 0;
      const intro = () => { if (el.classList.contains('used') || n >= frames.length) return; show(n++); setTimeout(() => (raf = requestAnimationFrame(intro)), 60); };
      setTimeout(intro, 500);
    }

    return {
      destroy() {
        cancelAnimationFrame(raf);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      },
    };
  }

  window.Viewer360 = { mount };
})();
