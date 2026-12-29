/* =========================================================
   GIH AUTOS — ajuda do painel
   ---------------------------------------------------------
   "O que você quer fazer?" + balão que aponta o botão certo.
   Cada passo tem:
     r     tela onde o passo acontece (ver casa())
     alvo  o que fica iluminado (seletor CSS; pode ser mais de um)
     t, x  título e texto do balão
     ate   aviso que faz andar sozinho (o painel chama AJUDA.aviso)
     prox  texto do botão para andar à mão (opcional)
   O fundo escurece mas não trava: a pessoa mexe no painel normal.
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const { I } = window.UI;
  let P = null;                 // ponte com o painel: { celular, modal, ir, rota, temPreparando }
  let G = null;                 // guia em andamento
  let raf = 0;

  /* ---------------- os caminhos ---------------- */
  const GUIAS = {
    cadastrar: {
      t: 'Cadastrar um carro', d: 'Fotos, dados, preço e publicar', ic: 'plus', fim: 'Carro cadastrado!',
      passos: () => P.celular() ? [
        { r: 'estoque', alvo: '[data-g=novo]', t: 'Comece por aqui', x: 'Toque no botão azul para cadastrar um carro.', ate: 'rota:rapido' },
        { r: 'rapido1', alvo: '[data-g=fotos]', t: '1. Fotos', x: 'Tire a foto na hora ou escolha da galeria. A primeira vira a capa.', ate: 'fotos', prox: 'Pular fotos' },
        { r: 'rapido1', alvo: '[data-g=segue]', t: 'Siga em frente', x: 'Toque aqui para ir aos dados do carro.', ate: 'rota:rapido' },
        { r: 'rapido2', alvo: '[data-g=dados]', t: '2. Dados e preço', x: 'Preencha marca, modelo, ano, km e preço. Depois toque em “Continuar”.', ate: 'rota:rapido' },
        { r: 'rapido3', alvo: '[data-g=salvar]', t: '3. Publicar', x: 'Confira o anúncio e toque aqui. Com o banco ligado, o carro entra no site na hora.', ate: 'salvou' },
      ] : [
        { r: 'estoque', alvo: '[data-g=novo]', t: 'Comece por aqui', x: 'Clique em “Cadastrar carro”. A tecla N faz a mesma coisa.', ate: 'rota:form' },
        { r: 'form', alvo: '[data-g=fotos]', t: '1. Fotos', x: 'Arraste as fotos do computador para cá, ou clique para escolher. A primeira vira a capa.', ate: 'fotos', prox: 'Pular fotos' },
        { r: 'form', alvo: '[data-g=dados]', t: '2. Dados do carro', x: 'O que tem * é obrigatório. O resto ajuda a vender, mas pode ficar para depois.', prox: 'Já preenchi' },
        { r: 'form', alvo: '[data-g=valor]', t: '3. Preço', x: 'Digite só os números. A parcela aparece sozinha.', prox: 'Próximo' },
        { r: 'form', alvo: '[data-g=opcionais]', t: '4. Opcionais', x: 'Clique em tudo o que o carro tem.', prox: 'Próximo' },
        { r: 'form', alvo: '[data-g=salvar]', t: '5. Salvar', x: 'Clique aqui. O painel pergunta se você quer publicar agora.', ate: 'salvou' },
      ],
    },
    foto: {
      t: 'Trocar ou adicionar fotos', d: 'Mudar a capa e a ordem', ic: 'cam', fim: 'Fotos atualizadas!',
      passos: () => [
        { r: 'estoque', alvo: '[data-g=carro]', t: 'Escolha o carro', x: P.celular() ? 'Toque na foto ou no nome do carro.' : 'Clique na foto ou no nome do carro que quer mudar.', ate: 'rota:form' },
        { r: 'form', alvo: '[data-g=fotos]', t: 'Mexa nas fotos', x: P.celular() ? 'Adicione fotos novas, use o × para tirar e as setas para mudar a ordem. A primeira é a capa.' : 'Arraste para mudar a ordem, use o × para tirar e solte fotos novas aqui. A primeira é a capa.', prox: 'Terminei as fotos' },
        { r: 'form', alvo: '[data-g=salvar]', t: 'Salve', x: 'Clique aqui para o site mostrar as fotos novas.', ate: 'salvou' },
      ],
    },
    preco: {
      t: 'Mudar o preço', d: 'Direto na lista, sem abrir o carro', ic: 'tag', fim: 'Preço atualizado!',
      passos: () => [
        { r: 'estoque', alvo: '[data-g=preco]', t: 'Ache o carro', x: P.celular() ? 'Toque no preço do carro que quer mudar.' : 'Clique no preço do carro que quer mudar.', ate: 'preco-abriu' },
        { r: 'estoque', alvo: '.ed-in', t: 'Digite o novo preço', x: P.celular() ? 'Só os números. Depois toque em “ok” no teclado ou fora do campo.' : 'Só os números. Aperte Enter para salvar ou Esc para desistir.', ate: 'preco', volta: 'preco-fechou' },
      ],
    },
    vendido: {
      t: 'Marcar como vendido', d: 'O carro sai do site na hora', ic: 'check', fim: 'Vendido! O carro já saiu do site.',
      passos: () => [
        { r: 'estoque', alvo: '[data-g=situacao]', t: 'Mude a situação', x: 'Abra a situação do carro que vendeu e escolha “Vendido”. Se errar, dá para desfazer.', ate: 'vendido' },
      ],
    },
    preparacao: {
      t: 'Acompanhar a preparação', d: 'Lavagem, polimento, revisão, documentos e fotos', ic: 'tool', fim: 'É isso! Com as 5 etapas prontas, é só publicar.',
      passos: () => [
        { r: '*', alvo: '[data-g=nav-prep]', t: 'Abra a preparação', x: (P.celular() ? 'Toque' : 'Clique') + ' em “Preparação”.', ate: 'rota:preparacao' },
        P.temPreparacao()
          ? { r: 'preparacao', alvo: '[data-g=etapas]', t: 'Marque o que ficou pronto', x: 'Cada botão é uma etapa. Marque quando terminar e desmarque se precisar refazer.', ate: 'etapa', prox: 'Entendi' }
          : { r: 'preparacao', alvo: '[data-g=por-prep]', t: 'Escolha um carro', x: 'Ele sai do site enquanto está sendo preparado e aparece aqui com as 5 etapas.', ate: 'pos-prep', prox: 'Entendi' },
      ],
    },
    tour: {
      t: 'Conhecer o painel', d: 'Um tour de 30 segundos', ic: 'eye', fim: 'Pronto! Qualquer dúvida, o “?” está sempre aqui.',
      passos: () => [
        { r: 'estoque', alvo: '[data-g=novo]', t: 'Cadastrar carro', x: 'É por aqui que todo carro novo entra.', prox: 'Próximo' },
        { r: 'estoque', alvo: '[data-g=lista]', t: 'Seu estoque', x: 'Mude o preço e a situação aqui mesmo. O site atualiza na hora.', prox: 'Próximo' },
        { r: 'estoque', alvo: '[data-g=filtros]', t: 'Filtros', x: 'Veja só os disponíveis, os reservados ou os vendidos.', prox: 'Próximo' },
        { r: 'estoque', alvo: '[data-g=nav-prep]', t: 'Preparação', x: 'Acompanhe lavagem, polimento, revisão, documentos e fotos de cada carro.', prox: 'Próximo' },
        { r: 'estoque', alvo: '[data-g=ajuda]', t: 'Ajuda', x: 'Ficou em dúvida? Abra o “?” e diga o que quer fazer.', prox: 'Terminar' },
      ],
    },
  };

  /* a tela atual serve para o passo? */
  const casa = (r, rota) => r === '*' || r === rota;
  const passo = () => G && G.passos[G.i];

  /* ---------------- menu "o que você quer fazer?" ---------------- */
  async function menu() {
    encerrar();
    const op = Object.entries(GUIAS).map(([k, g]) => `<button class="aj-op ${k === 'tour' ? 'tour' : ''}" data-m="${k}"><span class="ic">${I[g.ic]}</span><span><b>${g.t}</b><small>${g.d}</small></span>${I.right}</button>`).join('');
    const k = await P.modal({ titulo: 'O que você quer fazer?', texto: 'Escolha e eu mostro onde clicar, passo a passo.', corpo: `<div class="aj-ops">${op}</div>`, cls: 'aj', botoes: [] });
    if (k && GUIAS[k]) iniciar(k);
  }

  /* ---------------- andamento ---------------- */
  function iniciar(k) {
    encerrar();
    const g = GUIAS[k];
    G = { k, g, passos: g.passos(), i: 0, falta: 0, visto: -1 };
    /* se a pessoa já está no meio do caminho, começa dali */
    const j = G.passos.findIndex(p => p.r !== '*' && casa(p.r, P.rota()));
    const noForm = P.rota() === 'form' || P.rota().startsWith('rapido');
    if (j > 0 && noForm && !(k === 'cadastrar' && P.editando())) G.i = j;
    else if (!casa(G.passos[0].r, P.rota())) {
      G.esperaRota = true;
      P.ir('#/inicio');
    }
    monta(); laco();
  }
  function monta() {
    if ($('#aj-anel')) return;
    document.body.insertAdjacentHTML('beforeend', '<div id="aj-anel" aria-hidden="true"></div><div id="aj-balao" role="dialog" aria-live="polite" aria-label="Ajuda"></div>');
    $('#aj-balao').addEventListener('click', e => {
      const b = e.target.closest('[data-j]'); if (!b) return;
      if (b.dataset.j === 'prox') andar();
      else if (b.dataset.j === 'menu') menu();
      else encerrar();
    });
  }
  function encerrar() {
    G = null; cancelAnimationFrame(raf);
    $('#aj-anel')?.remove(); $('#aj-balao')?.remove();
  }
  function andar() {
    if (!G) return;
    G.i++; G.falta = 0;
    if (G.i >= G.passos.length) return concluir();
  }
  function concluir() {
    const g = G.g; G.fim = true;
    const b = $('#aj-balao'), a = $('#aj-anel'); if (a) a.classList.remove('on');
    b.className = 'fim on'; b.removeAttribute('style');
    b.innerHTML = `<span class="ok">${window.UI.CHECK}</span><b>${g.fim}</b><div class="aj-b"><button class="btn sm ghost" data-j="menu">Outra dúvida</button><button class="btn sm pri" data-j="sair">Fechar</button></div>`;
    const este = G; setTimeout(() => { if (G === este) encerrar(); }, 9000);
  }
  /* o painel avisa o que a pessoa fez */
  function aviso(ev) {
    const p = passo(); if (!p || G.fim) return;
    if (p.volta === ev && G.i > 0) { G.i--; G.falta = 0; return; }
    if (p.ate === ev) andar();
    /* pulou etapas (salvou direto, por exemplo): termina junto */
    else if (G.passos.findIndex((q, j) => j > G.i && q.ate === ev) === G.passos.length - 1 && ev === 'salvou') { G.i = G.passos.length - 1; andar(); }
  }
  function rota(r) {
    const p = passo(); if (!p || G.fim) return;
    G.falta = 0;
    if (G.esperaRota) { G.esperaRota = false; if (casa(p.r, r)) return; return encerrar(); }
    const prox = G.passos[G.i + 1];
    if (p.ate && p.ate.startsWith('rota:') && r.startsWith(p.ate.slice(5)) && (!prox || casa(prox.r, r))) return andar();
    if (casa(p.r, r)) return;
    const j = G.passos.findIndex(q => q.r !== '*' && casa(q.r, r));
    if (j >= 0) G.i = j; else encerrar();
  }

  /* ---------------- desenho: anel + balão ---------------- */
  const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  function uniao(els) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    els.forEach(el => { const r = el.getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function laco() { cancelAnimationFrame(raf); if (!G) return; desenha(); raf = requestAnimationFrame(laco); }
  function desenha() {
    if (!G || G.fim) return;
    const p = passo(), anel = $('#aj-anel'), bal = $('#aj-balao');
    if (!p || !anel) return;
    if ($('.pn-modal')) { anel.classList.remove('on'); bal.classList.remove('on'); return; }
    const els = $$(p.alvo).filter(vis);
    if (!els.length) {
      anel.classList.remove('on'); bal.classList.remove('on');
      if (++G.falta > 150) encerrar();
      return;
    }
    G.falta = 0;
    const W = document.documentElement.clientWidth, H = innerHeight;
    if (G.visto !== G.i) {
      G.visto = G.i;
      const n = G.passos.length;
      bal.className = '';
      bal.innerHTML = `<div class="aj-h"><small>${n > 1 ? `Passo ${G.i + 1} de ${n}` : G.g.t}</small><button class="aj-x" data-j="sair" aria-label="Sair da ajuda">${I.x}</button></div>
        <b>${p.t}</b><p>${p.x}</p>
        ${p.prox ? `<div class="aj-b"><span class="aj-pts" aria-hidden="true">${G.passos.map((_, i) => `<i class="${i === G.i ? 'on' : i < G.i ? 'ok' : ''}"></i>`).join('')}</span><button class="btn sm pri" data-j="prox">${p.prox}</button></div>`
          : `<div class="aj-b"><span class="aj-pts" aria-hidden="true">${G.passos.map((_, i) => `<i class="${i === G.i ? 'on' : i < G.i ? 'ok' : ''}"></i>`).join('')}</span></div>`}`;
      const r = uniao(els), fixo = els[0].closest('.pn-side,.pn-tab,.pn-top,.pn-barra');
      if (!fixo && (r.y < 90 || r.y + r.h > H - 40)) {
        const alto = r.h > H * 0.5;
        scrollBy({ top: alto ? r.y - 96 : r.y + r.h / 2 - H / 2, behavior: 'smooth' });
      }
    }
    const pad = 8, u = uniao(els);
    const x = Math.max(4, u.x - pad), y = Math.max(4, u.y - pad);
    const w = Math.min(W - 4, u.x + u.w + pad) - x, h = Math.min(H - 4, u.y + u.h + pad) - y;
    if (h <= 0) { anel.classList.remove('on'); } else {
      anel.classList.add('on');
      anel.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    }
    /* balão: o primeiro lado onde cabe inteiro sem cobrir o alvo */
    const bw = bal.offsetWidth, bh = bal.offsetHeight, g = 14, m = 12;
    const cx = Math.min(Math.max(m, x + w / 2 - bw / 2), W - bw - m);
    const cy = Math.min(Math.max(m, y + h / 2 - bh / 2), H - bh - m);
    const opc = [
      ['dir', x + w + g, cy, x + w + g + bw + m <= W],
      ['baixo', cx, y + h + g, y + h + g + bh + m <= H],
      ['esq', x - g - bw, cy, x - g - bw >= m],
      ['cima', cx, y - g - bh, y - g - bh >= m],
    ];
    if (P.celular()) opc.push(opc.shift());
    const o = opc.find(q => q[3]) || ['solto', W - bw - m, H - bh - m - (P.celular() ? 70 : 0), true];
    bal.style.left = Math.round(o[1]) + 'px'; bal.style.top = Math.round(o[2]) + 'px';
    bal.dataset.lado = o[0];
    bal.style.setProperty('--sx', Math.round(Math.min(Math.max(20, x + w / 2 - o[1]), bw - 20)) + 'px');
    bal.style.setProperty('--sy', Math.round(Math.min(Math.max(20, y + h / 2 - o[2]), bh - 20)) + 'px');
    bal.classList.add('on');
  }

  /* ---------------- primeira entrada ---------------- */
  async function boasVindas() {
    let ja = true; try { ja = !!localStorage.getItem('gih_tour'); localStorage.setItem('gih_tour', '1'); } catch (e) { /* sem armazenamento */ }
    if (ja) return;
    const v = await P.modal({ titulo: 'Quer conhecer o painel?', texto: 'Mostro o principal em 30 segundos. Dá para pular e ver depois no botão “?”.', botoes: [{ t: 'Agora não', v: 'nao', cls: 'ghost' }, { t: 'Fazer o tour', v: 'sim', cls: 'pri' }] });
    if (v === 'sim') iniciar('tour');
  }

  window.AJUDA = { ligar(ponte) { P = ponte; }, menu, iniciar, aviso, rota, encerrar, boasVindas, get ativa() { return !!G; } };
})();
