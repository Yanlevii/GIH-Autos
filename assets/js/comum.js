/* =========================================================
   GIH AUTOS — peças usadas pelo site E pelo painel
   ---------------------------------------------------------
   Formatos (R$, km), fotos, ícones e o cartão do carro. O cartão
   mora aqui para a prévia do painel ser igual ao que sai no site.
   ========================================================= */
(function () {
  'use strict';
  const L = window.LOJA, EST = window.ESTILOS;

  /* ---------------- formatos ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = n => (+n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const brl2 = n => (+n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = n => (+n || 0).toLocaleString('pt-BR');
  const sem = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pmt = (pv, taxaPct, n) => { const i = taxaPct / 100; return i === 0 ? pv / n : pv * i / (1 - Math.pow(1 + i, -n)); };
  /* a parcela do anúncio já desconta a entrada: ela aparece sempre junto do valor */
  const entrada = m => m.preco * L.financiamento.entrada / 100;
  const parcelaFin = m => pmt(m.preco - entrada(m), L.financiamento.taxaMes, L.financiamento.maxParcelas);
  const parcelaCartao = m => pmt(m.preco, L.cartao.taxaMes, L.cartao.maxParcelas);

  /* ---------------- carro ---------------- */
  /* campo vazio não deixa espaço duplo nem caixa vazia */
  const junta = (...p) => p.filter(x => x || x === 0).join(' ');
  const nome = m => junta(m.marca, m.modelo);
  const nomeCompleto = m => junta(m.marca, m.modelo, m.versao, m.ano);
  const estiloNome = m => EST[m.estilo] ? EST[m.estilo].nome : '';
  /* dado que a loja ainda não confirmou (data.js, "aConfirmar") */
  const aConfirmar = m => Array.isArray(m.aConfirmar) ? m.aConfirmar : [];
  const exemplo = m => aConfirmar(m).includes('preco') || aConfirmar(m).includes('carro');
  const seloPendente = m => exemplo(m) ? '<span class="tag ex">Exemplo</span>' : aConfirmar(m).length ? '<span class="tag ex">Dados a confirmar</span>' : '';
  const ehNovo = m => !!m.criadoEm && Date.now() - m.criadoEm < 7 * 864e5;

  /* ---------------- fotos ---------------- */
  /* nome de arquivo (assets/img/carros), data URL, {f, t} (enviada agora pelo painel) ou {id} (guardada no banco) */
  const doBanco = f => f.id && !f.f;
  const isUrl = f => /^(data:|https?:|blob:)/.test(f);
  const asset = n => 'assets/img/carros/' + String(n).replace(/\.(jpe?g|png)$/i, '.webp');
  const img = f => !f ? '' : typeof f === 'object' ? (doBanco(f) ? window.BANCO.foto(f.id, 'f') : f.f) : isUrl(f) ? f : asset(f);
  const thumb = f => !f ? '' : typeof f === 'object' ? (doBanco(f) ? window.BANCO.foto(f.id, 't') : f.t || f.f) : isUrl(f) ? f : asset(String(f).replace(/\.(jpe?g|png|webp)$/i, '-t.$1'));
  /* a caixa é 4:3, como as fotos. Foto de outro formato aparece inteira,
     com ela mesma desfocada no fundo, em vez de cortada. */
  function encaixa(i) {
    const box = i.closest('.ph,.gs,.gal-main'); if (!box || !i.naturalWidth || window.BANCO.pendente(i)) return;
    const r = i.naturalWidth / i.naturalHeight / (4 / 3), outro = Math.abs(r - 1) > 0.05;
    i.classList.toggle('inteira', outro);
    if (outro) {
      box.style.setProperty('--fundo', `url("${i.currentSrc || i.src}")`);
      /* as bordas da foto se dissolvem no fundo, sem linha de corte */
      i.style.setProperty('--lado', r > 1 ? 'to bottom' : 'to right');
      i.style.setProperty('--sobra', (r > 1 ? (1 - 1 / r) * 50 : (1 - r) * 50).toFixed(2) + '%');
    }
    box.classList.toggle('com-fundo', outro);
  }

  /* ---------------- ícones ---------------- */
  const I = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20Z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M10 17h10"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.6"/><path d="M7 21h10"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M5 4 3 6M19 4l2 2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.4c3 0 6 1.6 6 5"/></svg>',
    carro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15v-3l2-5c.4-1 1.2-1.5 2.2-1.5h9.6c1 0 1.8.5 2.2 1.5l2 5v3"/><path d="M3 12h18M3 15h18v2.5H3z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    moto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="16" r="3.5"/><circle cx="19" cy="16" r="3.5"/><path d="M5 16h5l3-5h4l2 5M14 6h3l2 5M9 11h4"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 13 4-4"/></svg>',
    engine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9h3l2-3h6v3h3l2 2v6h-3l-2 2H9l-2-3H4Z"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/></svg>',
    road: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7Z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
    swipe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12h16M16 8l4 4-4 4M8 8l-4 4 4 4"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
    tool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.4-2.4Z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H10l-4 4v-4H4Z"/><path d="M10 9.2a2 2 0 1 1 2.6 1.9c-.5.2-.6.5-.6 1M12 13.9v.1"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.3 9.3a2.8 2.8 0 1 1 4 2.7c-.9.5-1.3 1-1.3 2M12 17.2v.1"/></svg>',
    lista: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.1M4.5 12h.1M4.5 18h.1"/></svg>',
    grafico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
    img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="10" r="1.7"/><path d="m4 17.5 5-4.5 3.5 3 3.5-3.5 4.5 4.5"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8a1.4 1.4 0 0 1 0 2l-7 7a1.4 1.4 0 0 1-2 0Z"/><path d="M8 8h.1"/></svg>',
    ordem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5v14M8 19l-3-3M8 19l3-3M16 19V5M16 5l-3 3M16 5l3 3"/></svg>',
    gira: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 1 2.5 5.8M4 18v-4h4"/></svg>',
  };

  /* silhueta de carro para anúncios ainda sem foto */
  const SIL = `<svg viewBox="0 0 300 150" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M22 104v-18c0-8 5-13 13-15l40-9 34-28c6-5 13-7 21-7h62c9 0 16 3 22 9l30 30 26 5c9 2 15 9 15 18v15"/>
    <path d="M118 40l-26 28h70V36M180 36v32h62l-28-28"/>
    <circle cx="80" cy="108" r="22"/><circle cx="80" cy="108" r="6" fill="currentColor"/>
    <circle cx="226" cy="108" r="22"/><circle cx="226" cy="108" r="6" fill="currentColor"/>
    <path d="M102 108h102M22 104h36M248 104h30"/>
  </svg>`;

  const fotoHTML = (m, big) => m.fotos.length
    ? `<img src="${big ? img(m.fotos[0]) : thumb(m.fotos[0])}" alt="${esc(junta(m.marca, m.modelo, m.ano))}" loading="lazy" decoding="async">`
    : `<div class="nophoto">${SIL}<small>Foto em breve</small></div>`;

  /* ---------------- cartão do carro ---------------- */
  /* op.fav: está nos favoritos · op.previa: dentro do painel, sem link nem coração */
  function cardHTML(m, op = {}) {
    const tags = [seloPendente(m)];
    if (m.status === 'reservado') tags.push('<span class="tag r">Reservado</span>');
    if (m.status === 'vendido') tags.push('<span class="tag v">Vendido</span>');
    if (ehNovo(m) && m.status === 'disponivel') tags.push('<span class="tag n">Novo</span>');
    if (m.destaque && m.status === 'disponivel') tags.push('<span class="tag g">Destaque</span>');
    if (m.km !== '' && m.km < 5000 && m.status === 'disponivel') tags.push('<span class="tag">Baixa km</span>');
    const topo = [esc(m.marca), esc(estiloNome(m))].filter(Boolean).join(' · ');
    const temKm = m.km !== '' && m.km != null;
    return `<article class="card ${m.status === 'vendido' ? 'sold' : ''}" ${op.previa ? '' : 'data-tilt'}>
      ${op.previa ? '' : `<a class="cover" href="#/carro/${encodeURIComponent(m.id)}" aria-label="Ver ${esc(nome(m))}"></a>`}
      <div class="ph">${fotoHTML(m)}<div class="tags">${tags.join('')}</div>${m.motor ? `<span class="cc">${esc(m.motor)}</span>` : ''}</div>
      ${op.previa ? '' : `<button class="fav ${op.fav ? 'on' : ''}" data-a="fav" data-id="${esc(m.id)}" aria-pressed="${!!op.fav}" aria-label="${op.fav ? 'Remover dos' : 'Salvar nos'} favoritos">${I.heart}</button>`}
      <div class="bd">
        ${topo ? `<span class="mk">${topo}</span>` : ''}
        <h3>${esc(m.modelo) || (op.previa ? 'Modelo' : '')}</h3>
        ${m.versao ? `<span class="vs">${esc(m.versao)}</span>` : ''}
        <div class="meta">${m.ano ? `<span>${I.cal}${m.ano}</span>` : ''}${temKm ? `<span>${I.gauge}${num(m.km)} km</span>` : ''}${m.cambio ? `<span>${I.engine}${esc(m.cambio)}</span>` : ''}</div>
        <div class="pr"><div><small>${m.status === 'vendido' ? 'Vendido' : m.preco ? `${L.financiamento.maxParcelas}x de <em>${brl(parcelaFin(m))}</em><span> com ${L.financiamento.entrada}% de entrada*</span>` : 'À vista'}</small><b>${m.preco ? brl(m.preco) : op.previa ? 'Preço' : 'Consulte'}</b></div><span class="go">${I.arrow}</span></div>
      </div>
    </article>`;
  }

  /* "check" que se desenha sozinho: fecha bem uma tarefa (test-drive, publicar carro) */
  const CHECK = '<svg class="chk" viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="28" pathLength="1"/><path d="m20.5 33 8.2 8.2L44.5 24.5" pathLength="1"/></svg>';
  /* cartão no meio da tela por menos de 2 s. Não bloqueia clique nem rolagem;
     o texto também sai no aviso do rodapé, por isso fica fora do leitor de tela */
  let tf;
  function festa(titulo, sub = '') {
    clearTimeout(tf); const velho = document.getElementById('festa'); if (velho) velho.remove();
    const el = document.createElement('div'); el.id = 'festa'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div>${CHECK}<b>${esc(titulo)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
    document.body.append(el);
    tf = setTimeout(() => { el.classList.add('sai'); tf = setTimeout(() => el.remove(), 260); }, 1700);
  }

  window.UI = { CHECK, festa, esc, brl, brl2, num, sem, pmt, entrada, parcelaFin, parcelaCartao, aConfirmar, exemplo, junta, nome, nomeCompleto, estiloNome, ehNovo, img, thumb, encaixa, I, SIL, fotoHTML, cardHTML };
})();
