/* =========================================================
   GIH AUTOS — aplicação
   Rotas por hash:  #/  (início)   #/carro/<id>   #/sec/<secao>
   ========================================================= */
(function () {
  'use strict';
  const L = window.LOJA; let M = window.ESTOQUE; const EST = window.ESTILOS, FX = window.FAIXAS, PF = window.PERFIS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- utilidades ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const brl2 = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = n => n.toLocaleString('pt-BR');
  const pmt = (pv, taxaPct, n) => { const i = taxaPct / 100; return i === 0 ? pv / n : pv * i / (1 - Math.pow(1 + i, -n)); };
  const wa = msg => `https://wa.me/${L.whatsapp}?text=${encodeURIComponent(msg)}`;
  /* fotos: nome de arquivo (assets/img/carros), data URL (enviada pelo painel) ou {f, t} */
  const asset = n => 'assets/img/carros/' + String(n).replace(/\.(jpe?g|png)$/i, '.webp');
  const img = f => !f ? '' : typeof f === 'object' ? f.f : /^(data:|https?:|blob:)/.test(f) ? f : asset(f);
  const thumb = f => !f ? '' : typeof f === 'object' ? (f.t || f.f) : /^(data:|https?:|blob:)/.test(f) ? f : asset(String(f).replace(/\.(jpe?g|png|webp)$/i, '-t.$1'));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ga_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ga_' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } },
  };
  const publicas = () => M.filter(m => m.status !== 'vendido' && m.status !== 'preparando');
  const byId = id => M.find(m => m.id === id);
  const parcelaFin = m => pmt(m.preco * 0.7, L.financiamento.taxaMes, L.financiamento.maxParcelas);
  const parcelaCartao = m => pmt(m.preco, L.cartao.taxaMes, L.cartao.maxParcelas);

  let favs = store.get('favs', []);
  let recentes = store.get('recentes', []);
  const F = { q: '', marca: '', estilo: '', faixa: '', ano: '', perfil: '', ord: 'destaque', limite: 8 };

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
  };

  /* logo oficial da GIH Autos */
  const EMBLEM = `<img src="assets/img/icons/logo-192.webp" alt="" width="96" height="96" style="width:100%;height:100%;display:block;border-radius:50%">`;

  /* silhueta de carro para anúncios ainda sem foto */
  const SIL = `<svg viewBox="0 0 300 150" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M22 104v-18c0-8 5-13 13-15l40-9 34-28c6-5 13-7 21-7h62c9 0 16 3 22 9l30 30 26 5c9 2 15 9 15 18v15"/>
    <path d="M118 40l-26 28h70V36M180 36v32h62l-28-28"/>
    <circle cx="80" cy="108" r="22"/><circle cx="80" cy="108" r="6" fill="currentColor"/>
    <circle cx="226" cy="108" r="22"/><circle cx="226" cy="108" r="6" fill="currentColor"/>
    <path d="M102 108h102M22 104h36M248 104h30"/>
  </svg>`;

  const fotoHTML = (m, big) => m.fotos.length
    ? `<img src="${big ? img(m.fotos[0]) : thumb(m.fotos[0])}" alt="${esc(m.marca + ' ' + m.modelo + ' ' + m.ano)}" loading="lazy" decoding="async">`
    : `<div class="nophoto">${SIL}<small>Foto em breve</small></div>`;

  /* ---------------- cartão ---------------- */
  function cardHTML(m) {
    const on = favs.includes(m.id);
    const tags = [];
    if (m.status === 'reservado') tags.push('<span class="tag r">Reservado</span>');
    if (m.status === 'vendido') tags.push('<span class="tag v">Vendido</span>');
    if (m.destaque && m.status === 'disponivel') tags.push('<span class="tag g">Destaque</span>');
    if (m.km < 5000 && m.status === 'disponivel') tags.push('<span class="tag">Baixa km</span>');
    return `<article class="card ${m.status === 'vendido' ? 'sold' : ''}" data-tilt>
      <a class="cover" href="#/carro/${m.id}" aria-label="Ver ${esc(m.marca + ' ' + m.modelo)}"></a>
      <div class="ph">${fotoHTML(m)}<div class="tags">${tags.join('')}</div><span class="cc">${esc(m.motor)}</span></div>
      <button class="fav ${on ? 'on' : ''}" data-a="fav" data-id="${m.id}" aria-pressed="${on}" aria-label="${on ? 'Remover dos' : 'Salvar nos'} favoritos">${I.heart}</button>
      <div class="bd">
        <span class="mk">${esc(m.marca)} · ${esc(EST[m.estilo].nome)}</span>
        <h3>${esc(m.modelo)}</h3>
        <span class="vs">${esc(m.versao)}</span>
        <div class="meta"><span>${I.cal}${m.ano}</span><span>${I.gauge}${num(m.km)} km</span><span>${I.engine}${esc(m.cambio)}</span></div>
        <div class="pr"><div><small>${m.status === 'vendido' ? 'Vendido' : `ou ${L.financiamento.maxParcelas}x de <em>${brl(parcelaFin(m))}</em>*`}</small><b>${brl(m.preco)}</b></div><span class="go">${I.arrow}</span></div>
      </div>
    </article>`;
  }

  /* ---------------- filtros ---------------- */
  function filtrar() {
    let r = publicas();
    if (F.q) {
      const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const termos = norm(F.q).split(/\s+/).filter(Boolean);
      r = r.filter(m => { const alvo = norm([m.marca, m.modelo, m.versao, EST[m.estilo].nome, m.cambio, m.combustivel, m.cor, m.ano, m.motor].join(' ')); return termos.every(t => alvo.includes(t)); });
    }
    if (F.marca) r = r.filter(m => m.marca === F.marca);
    if (F.estilo) r = r.filter(m => m.estilo === F.estilo);
    if (F.faixa) { const f = FX.find(x => x.id === F.faixa); r = r.filter(m => m.preco >= f.min && m.preco < f.max); }
    if (F.ano) r = r.filter(m => m.ano >= +F.ano);
    if (F.perfil) { const p = PF.find(x => x.id === F.perfil); r = r.filter(p.filtro); }
    const o = {
      destaque: (a, b) => (b.destaque - a.destaque) || (a.status === 'reservado') - (b.status === 'reservado') || b.ano - a.ano,
      menor: (a, b) => a.preco - b.preco, maior: (a, b) => b.preco - a.preco,
      km: (a, b) => a.km - b.km, novo: (a, b) => b.ano - a.ano,
    };
    return r.sort(o[F.ord] || o.destaque);
  }
  const marcas = () => [...new Set(publicas().map(m => m.marca))].sort();

  function estoqueHTML() {
    const r = filtrar();
    const ativos = [];
    if (F.q) ativos.push(['q', `“${F.q}”`]);
    if (F.marca) ativos.push(['marca', F.marca]);
    if (F.estilo) ativos.push(['estilo', EST[F.estilo].nome]);
    if (F.faixa) ativos.push(['faixa', FX.find(x => x.id === F.faixa).nome]);
    if (F.ano) ativos.push(['ano', `${F.ano} ou mais novo`]);
    if (F.perfil) ativos.push(['perfil', PF.find(x => x.id === F.perfil).nome]);
    const chips = Object.entries(EST).filter(([k]) => publicas().some(m => m.estilo === k))
      .map(([k, v]) => `<button class="chip ${F.estilo === k ? 'on' : ''}" data-a="estilo" data-v="${k}">${v.nome}<span class="n">${publicas().filter(m => m.estilo === k).length}</span></button>`).join('');
    const vis = r.slice(0, F.limite);
    return `<div class="filters"><button class="chip ${!F.estilo ? 'on' : ''}" data-a="estilo" data-v="">Todos</button>${chips}</div>
      <div class="toolbar">
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="count"><b>${r.length}</b> ${r.length === 1 ? 'carro encontrado' : 'carros encontrados'}</span>
        <div class="active-f">${ativos.map(([k, t]) => `<button data-a="rmf" data-k="${k}" aria-label="Remover filtro ${esc(t)}">${esc(t)} ✕</button>`).join('')}${ativos.length > 1 ? '<button data-a="limpar">Limpar tudo</button>' : ''}</div></div>
        <div class="fld sel"><label for="ord">Ordenar</label><select id="ord" data-c="ord">
          ${[['destaque', 'Destaques'], ['menor', 'Menor preço'], ['maior', 'Maior preço'], ['km', 'Menor km'], ['novo', 'Mais novos']].map(([v, t]) => `<option value="${v}" ${F.ord === v ? 'selected' : ''}>${t}</option>`).join('')}
        </select></div>
      </div>
      <div class="grid stg" id="grid">${vis.length ? vis.map(cardHTML).join('') : `<div class="empty"><h3>Nenhum carro com esses filtros</h3><p class="mute">Tire algum filtro ou chame a gente: se não estiver no pátio, a gente procura para você.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap"><button class="btn sm" data-a="limpar">Limpar filtros</button><a class="btn sm wa" target="_blank" rel="noopener" href="${wa('Olá! Estou procurando um carro e não achei no site. Vocês conseguem encontrar para mim?')}">${I.wa}Encomendar carro</a></div></div>`}</div>
      ${r.length > F.limite ? `<div class="more"><button class="btn" data-a="mais">Ver mais ${Math.min(8, r.length - F.limite)} ${Math.min(8, r.length - F.limite) === 1 ? 'carro' : 'carros'} ${I.arrow}</button></div>` : ''}`;
  }
  function refreshEstoque(scroll) {
    const box = $('#estoque-box'); if (!box) return;
    box.innerHTML = estoqueHTML();
    observe(box);
    bindTilt(box); markImgs(box);
    if (scroll) $('#estoque').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }

  /* ---------------- header / footer ---------------- */
  function header(home) {
    const links = [['estoque', 'Estoque'], ['financiar', 'Financiar'], ['troca', 'Troca'], ['loja', 'A loja'], ['duvidas', 'Dúvidas']];
    const href = s => home ? `#/sec/${s}` : `#/sec/${s}`;
    return `<header class="hdr" id="hdr"><div class="wrap">
      <a class="brand" href="#/" aria-label="GIH Autos, início"><span class="em">${EMBLEM}</span><b>GIH<small>Autos</small></b></a>
      <nav class="nav" aria-label="Principal">${links.map(([s, t]) => `<a href="${href(s)}" data-sec="${s}">${t}</a>`).join('')}</nav>
      <div class="hdr-cta">
        <button class="ico-btn" data-a="favs" aria-label="Favoritos">${I.heart}<span class="badge ${favs.length ? 'on' : ''}" id="favn">${favs.length}</span></button>
        <a class="btn pri sm" href="${wa('Olá, GIH Autos! Vim pelo site.')}" target="_blank" rel="noopener">${I.wa}Chamar no Whats</a>
        <button class="ico-btn burger" data-a="menu" aria-label="Abrir menu">${I.menu}</button>
      </div></div></header>
      <div class="mnav" id="mnav" aria-hidden="true">
        <button class="ico-btn x" data-a="menu" aria-label="Fechar menu">${I.x}</button>
        ${links.map(([s, t], i) => `<a href="#/sec/${s}" data-a="mclose" style="transition-delay:${0.15 + i * 0.06}s">${t}</a>`).join('')}
        <a class="btn pri" href="${wa('Olá, GIH Autos! Vim pelo site.')}" target="_blank" rel="noopener">${I.wa}Chamar no Whats</a>
      </div>`;
  }
  function footer() {
    return `<section class="final"><div class="wrap">
        <span class="kick rv">Seu próximo carro está aqui</span>
        <h2 class="rv" style="margin-top:18px">Realize<br><span class="o">seu sonho</span></h2>
        <p class="rv">Venda, compra e troca de carros em ${esc(L.cidade)}. Financie em até ${L.financiamento.maxParcelas}x ou parcele no cartão em até ${L.cartao.maxParcelas}x.</p>
        <div class="hero-ctas rv"><a class="btn wa" href="${wa('Olá! Quero realizar meu sonho do carro novo 🚗')}" target="_blank" rel="noopener">${I.wa}Falar com um vendedor</a><a class="btn" href="#/sec/estoque">Ver estoque ${I.arrow}</a></div>
      </div></section>
      <footer class="ftr"><div class="wrap">
        <div class="cols">
          <div><a class="brand" href="#/"><span class="em">${EMBLEM}</span><b>GIH<small>Autos</small></b></a><p class="mute" style="margin-top:16px;max-width:320px">Loja de carros em ${esc(L.cidade)}. Venda, compra e troca, com financiamento em até ${L.financiamento.maxParcelas}x.</p></div>
          <div><h4>Estoque</h4><ul>${Object.entries(EST).filter(([k]) => publicas().some(m => m.estilo === k)).map(([k, v]) => `<li><button data-a="goestilo" data-v="${k}">${v.nome}</button></li>`).join('')}</ul></div>
          <div><h4>Loja</h4><ul><li><a href="#/sec/financiar">Financiamento</a></li><li><a href="#/sec/troca">Seu carro na troca</a></li><li><a href="#/sec/loja">Horário e endereço</a></li><li><a href="#/sec/duvidas">Dúvidas</a></li><li><a href="painel.html">Área da loja</a></li></ul></div>
          <div><h4>Contato</h4><ul><li><a href="${wa('Olá, GIH Autos!')}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="${L.instagram}" target="_blank" rel="noopener">${esc(L.instagramUser)}</a></li><li><a href="${L.linktree}" target="_blank" rel="noopener">Linktree</a></li>${(L.telefones || []).map(t => `<li><a href="tel:+55${t.replace(/\D/g, '')}">${esc(t)}</a></li>`).join('')}<li><span class="mute">${esc(L.endereco)}</span></li></ul></div>
        </div>
        <div class="giant" aria-hidden="true">GIH AUTOS</div>
        <div class="bot"><span>© ${new Date().getFullYear()} ${esc(L.nome)}. Todos os direitos reservados.</span><span>*Parcelas estimadas com taxa de referência. Sujeito a análise de crédito.</span></div>
      </div></footer>
      <a class="wa-float" href="${wa('Olá, GIH Autos! Vim pelo site.')}" target="_blank" rel="noopener" aria-label="Chamar no WhatsApp">${I.wa}</a>
      <div class="drawer" id="drawer" aria-hidden="true"><div class="scrim" data-a="favs"></div><aside class="panel" role="dialog" aria-label="Favoritos"><div class="dh"><h3>Favoritos</h3><button class="ico-btn" data-a="favs" aria-label="Fechar">${I.x}</button></div><div class="db" id="favbody"></div></aside></div>`;
  }

  /* ---------------- simulador ---------------- */
  const SIM = { modo: 'fin', valor: 35000, entrada: 30, n: 48, carroId: '' };
  function simHTML(m) {
    if (m) { SIM.valor = m.preco; SIM.carroId = m.id; }
    const opts = publicas().filter(x => x.status === 'disponivel').map(x => `<option value="${x.id}" ${SIM.carroId === x.id ? 'selected' : ''}>${esc(x.marca + ' ' + x.modelo)} · ${brl(x.preco)}</option>`).join('');
    return `<div class="sim" id="sim">
      <div class="sim-ctrl">
        ${m ? '' : `<div class="fld sel sim-pick"><label for="simmoto">Escolha o carro</label><select id="simmoto" data-c="simmoto"><option value="">Digitar o valor</option>${opts}</select></div>`}
        <div class="seg" role="tablist" aria-label="Forma de pagamento"><span class="pill"></span><button role="tab" data-a="simmodo" data-v="fin">Financiamento</button><button role="tab" data-a="simmodo" data-v="cartao">Cartão</button></div>
        ${m ? '' : `<div class="rng"><div class="row"><label for="simvalor">Valor do carro</label><b id="simvalorv"></b></div><input type="range" id="simvalor" min="20000" max="300000" step="1000" data-c="simvalor"></div>`}
        <div class="rng" id="simentbox"><div class="row"><label for="siment">Entrada</label><b id="simentv"></b></div><input type="range" id="siment" min="0" max="80" step="5" data-c="siment"></div>
        <div><div class="rng"><div class="row"><span>Parcelas</span></div></div><div class="parc" id="simparc"></div></div>
      </div>
      <div class="tacho" aria-live="polite">${tachoSVG()}<div class="read"><small id="simlbl">Parcela estimada</small><b id="simpar">—</b><span id="simtot"></span></div></div>
    </div>
    <div class="hero-ctas" style="margin-top:20px"><a class="btn wa" id="simwa" target="_blank" rel="noopener">${I.wa}Quero essa condição</a></div>
    <p class="fine">Simulação com taxa de referência de ${String(L.financiamento.taxaMes).replace('.', ',')}% a.m. no financiamento e ${String(L.cartao.taxaMes).replace('.', ',')}% a.m. no cartão. A taxa final depende da análise de crédito. Não inclui IOF, cadastro e registro.</p>`;
  }
  function tachoSVG() {
    // arco de 240° (de -210° a 30°), centro 130,130, raio 104
    const ticks = [];
    for (let i = 0; i <= 40; i++) {
      const a = (-210 + i * 6) * Math.PI / 180, big = i % 5 === 0, r1 = big ? 86 : 94, r2 = 104;
      const red = i >= 32;
      ticks.push(`<line x1="${130 + r1 * Math.cos(a)}" y1="${130 + r1 * Math.sin(a)}" x2="${130 + r2 * Math.cos(a)}" y2="${130 + r2 * Math.sin(a)}" stroke="${red ? '#ff4d4d' : big ? '#eef2f6' : '#3a414c'}" stroke-width="${big ? 3 : 1.6}" stroke-linecap="round"/>`);
      if (big) { const rl = 72; ticks.push(`<text x="${130 + rl * Math.cos(a)}" y="${130 + rl * Math.sin(a) + 4}" text-anchor="middle" fill="${red ? '#ff4d4d' : '#9aa4b1'}" font-family="Barlow Condensed" font-weight="700" font-size="13">${i / 5}</text>`); }
    }
    return `<svg viewBox="0 0 260 260" aria-hidden="true">
      <defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#1d5fb8"/><stop offset="1" stop-color="#3b8ee8"/></linearGradient></defs>
      <circle cx="130" cy="130" r="124" fill="#0d0f13" stroke="rgba(255,255,255,.08)" stroke-width="2"/>
      <path id="tarc" d="${arc(130, 130, 112, -210, 30)}" fill="none" stroke="#1c2028" stroke-width="6" stroke-linecap="round"/>
      <path id="tfill" d="${arc(130, 130, 112, -210, 30)}" fill="none" stroke="url(#tg)" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" style="transition:stroke-dashoffset 1.1s cubic-bezier(.34,1.56,.64,1)"/>
      ${ticks.join('')}
      <text x="130" y="96" text-anchor="middle" fill="#687382" font-family="Barlow Condensed" font-weight="700" font-size="10" letter-spacing="2">x1000 R$</text>
      <g class="needle" id="needle" style="transform:rotate(-210deg)"><path d="M130 126 L222 130 L130 134 Z" fill="#3b8ee8"/></g>
      <circle cx="130" cy="130" r="12" fill="#08090c" stroke="#3b8ee8" stroke-width="3"/>
    </svg>`;
  }
  function arc(cx, cy, r, a0, a1) {
    const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  }
  function simUpdate() {
    const box = $('#sim'); if (!box) return;
    const fin = SIM.modo === 'fin';
    const lista = fin ? [12, 24, 36, 48, 60].filter(n => n <= L.financiamento.maxParcelas) : [6, 10, 12, 18, 24].filter(n => n <= L.cartao.maxParcelas);
    if (!lista.includes(SIM.n)) SIM.n = lista[lista.length - 1];
    $('#simparc').innerHTML = lista.map(n => `<button data-a="simn" data-v="${n}" class="${n === SIM.n ? 'on' : ''}">${n}x</button>`).join('');
    $$('.seg button', box.parentNode).forEach(b => b.classList.toggle('on', b.dataset.v === SIM.modo));
    const on = $('.seg button.on', box.parentNode), pill = $('.seg .pill', box.parentNode);
    if (on && pill) { pill.style.left = on.offsetLeft + 'px'; pill.style.width = on.offsetWidth + 'px'; }
    const v = $('#simvalor'); if (v) { v.value = SIM.valor; v.style.setProperty('--p', ((SIM.valor - 20000) / (300000 - 20000) * 100) + '%'); $('#simvalorv').textContent = brl(SIM.valor); }
    const e = $('#siment'); e.value = SIM.entrada; e.style.setProperty('--p', (SIM.entrada / 80 * 100) + '%');
    $('#simentbox').style.display = fin ? '' : 'none';
    const entrada = fin ? SIM.valor * SIM.entrada / 100 : 0;
    $('#simentv').textContent = `${SIM.entrada}% · ${brl(entrada)}`;
    const pv = SIM.valor - entrada;
    const par = pmt(pv, fin ? L.financiamento.taxaMes : L.cartao.taxaMes, SIM.n);
    $('#simpar').textContent = brl2(par);
    $('#simtot').textContent = `${SIM.n}x · total ${brl(par * SIM.n + entrada)}`;
    $('#simlbl').textContent = fin ? 'Parcela estimada' : 'Parcela no cartão';
    // tacômetro: escala 0–8 mil
    const frac = Math.max(0, Math.min(1, par / 8000));
    $('#needle').style.transform = `rotate(${-210 + frac * 240}deg)`;
    $('#tfill').style.strokeDashoffset = String(100 - frac * 100);
    const m = byId(SIM.carroId);
    const nome = m ? `${m.marca} ${m.modelo} ${m.ano}` : `um carro de ${brl(SIM.valor)}`;
    const msg = fin
      ? `Olá! Simulei no site o financiamento de ${nome}: entrada de ${brl(entrada)} + ${SIM.n}x de ${brl2(par)}. Posso fazer a análise de crédito?`
      : `Olá! Simulei no site ${nome} no cartão em ${SIM.n}x de ${brl2(par)}. Como faço?`;
    $('#simwa').href = wa(msg);
  }

  /* ---------------- horário ---------------- */
  // 0=domingo … 6=sábado → [abre, fecha] em horas; ajuste junto com LOJA.horario
  const EXP = L.expediente || { 1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [8, 13] };
  /* feriados fixos (nacionais, Ceará e Fortaleza): sem agendamento nesses dias */
  const FERIADOS = L.feriados || ['01-01', '03-19', '03-25', '04-21', '05-01', '08-15', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
  const feriado = d => FERIADOS.includes(String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));
  function abertoAgora() { const d = new Date(), e = feriado(d) ? null : EXP[d.getDay()]; const h = d.getHours() + d.getMinutes() / 60; return !!e && h >= e[0] && h < e[1]; }

  /* ---------------- HOME ---------------- */
  function home() {
    const hero = publicas().find(m => m.destaque && m.fotos.length && m.status === 'disponivel') || publicas().find(m => m.fotos.length) || null;
    const dest = publicas().filter(m => m.destaque);
    const marcasMq = [...new Set(publicas().map(m => m.marca))];
    const est = Object.entries(EST).filter(([k]) => publicas().some(m => m.estilo === k));
    const rec = recentes.map(byId).filter(Boolean).slice(0, 8);
    const d = new Date().getDay();
    const diaIdx = d === 0 ? 2 : d === 6 ? 1 : 0;
    const fotos = publicas().filter(m => m.fotos.length).flatMap(m => m.fotos).slice(0, 6);
    while (fotos.length < 6 && fotos.length) fotos.push(fotos[fotos.length % 3]);

    return header(true) + `<main>
    <section class="hero" id="topo">
      <div class="hero-bg" id="herobg" style="background-image:url('${img(L.fotoHero || (hero && hero.fotos[0]))}')"></div>
      <div class="hero-lines" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="top:${8 + i * 10}%;animation-delay:${(i * 0.37) % 2.6}s;animation-duration:${1.8 + (i % 3) * 0.6}s"></i>`).join('')}</div>
      <div class="hero-giant" id="giant" aria-hidden="true">GIH AUTOS</div>
      <div class="wrap">
        <span class="hero-tag fade-up"><span class="dot"></span>Loja de carros em ${esc(L.cidade.split(' —')[0])}</span>
        <h1><span class="ln"><span>Realize</span></span><span class="ln"><span>seu sonho</span></span><span class="ln gd"><span>sobre quatro rodas</span></span></h1>
        <p class="hero-sub fade-up d1">Venda, compra e troca de carros. Financie em até <b>${L.financiamento.maxParcelas}x</b> ou parcele no cartão em até <b>${L.cartao.maxParcelas}x</b>.</p>
        <div class="hero-ctas fade-up d2"><a class="btn pri" href="#/sec/estoque">Ver carros disponíveis ${I.arrow}</a><a class="btn wa" href="${wa('Olá, GIH Autos! Vim pelo site e quero saber mais.')}" target="_blank" rel="noopener">${I.wa}Falar no WhatsApp</a></div>
        <div class="hero-stats fade-up d3">
          <div class="stat"><b><span data-count="${publicas().length}">0</span></b><span>Carros no pátio</span></div>
          <div class="stat"><b><span data-count="${L.financiamento.maxParcelas}">0</span><em>x</em></b><span>No financiamento</span></div>
          <div class="stat"><b><span data-count="${L.cartao.maxParcelas}">0</span><em>x</em></b><span>No cartão</span></div>
          <div class="stat"><b><span data-count="${(L.seguidores / 1000).toFixed(1)}" data-dec="1">0</span><em> mil</em></b><span>Seguidores</span></div>
        </div>
        ${hero ? `<a class="hero-card fade-up d4" href="#/carro/${hero.id}"><img src="${thumb(hero.fotos[0])}" alt=""><div><small>Destaque da semana</small><strong>${esc(hero.marca + ' ' + hero.modelo)}</strong><span>${brl(hero.preco)}</span></div></a>` : ''}
      </div>
      <span class="scroll-hint" aria-hidden="true"></span>
    </section>

    <section class="wrap" aria-label="Buscar carro">
      <div class="search rv"><form id="busca" role="search">
        <div class="fld q"><label for="bq">O que você procura?</label><input id="bq" name="q" placeholder="Ex.: Onix, SUV, automático…" autocomplete="off" value="${esc(F.q)}"></div>
        <div class="fld sel"><label for="bm">Marca</label><select id="bm" name="marca"><option value="">Todas</option>${marcas().map(x => `<option ${F.marca === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
        <div class="fld sel"><label for="bf">Preço</label><select id="bf" name="faixa"><option value="">Qualquer valor</option>${FX.map(f => `<option value="${f.id}" ${F.faixa === f.id ? 'selected' : ''}>${f.nome}</option>`).join('')}</select></div>
        <div class="fld sel"><label for="ba">Ano</label><select id="ba" name="ano"><option value="">Qualquer ano</option>${[2024, 2022, 2020, 2018, 2015, 2010].map(a => `<option value="${a}" ${+F.ano === a ? 'selected' : ''}>${a} ou mais novo</option>`).join('')}</select></div>
        <button class="btn pri" type="submit">${I.search}Buscar</button>
      </form></div>
    </section>

    <section class="hl wrap" aria-label="Atalhos">
      <div class="hl-row">
        ${[['Disponíveis', 'carro', '#/sec/estoque'], ['Clientes', 'users', '#/sec/clientes'], ['Feedbacks', 'star', '#/sec/clientes'], ['Financiar', 'card', '#/sec/financiar'], ['Troca', 'swap', '#/sec/troca'], ['Horário', 'clock', '#/sec/loja'], ['Localização', 'pin', '#/sec/loja']]
          .map(([t, i, h]) => `<a href="${h}"><span class="ring"><span>${I[i]}</span></span>${t}</a>`).join('')}
      </div>
    </section>

    <div class="mq" aria-hidden="true"><div class="mq-track">${[0, 1].map(() => `<span>${['Venda', 'Compra', 'Troca', `Financie em até ${L.financiamento.maxParcelas}x`, `Cartão em até ${L.cartao.maxParcelas}x`, 'Realize seu sonho'].map(t => `${t}<i></i>`).join('')}</span>`).join('')}</div></div>
    <div class="mq alt" aria-hidden="true"><div class="mq-track">${[0, 1].map(() => `<span>${marcasMq.concat(marcasMq).map(t => `${esc(t)}<i></i>`).join('')}</span>`).join('')}</div></div>

    ${dest.length ? `<section class="band wrap" style="padding-top:40px"><div class="shead"><div><span class="kick rv">Chegou no pátio</span><h2 class="split" style="margin-top:14px">Destaques <span class="gd">da semana</span></h2></div>
      <div class="rail-nav rv"><button class="ico-btn" data-a="rail" data-d="-1" aria-label="Anterior">${I.left}</button><button class="ico-btn" data-a="rail" data-d="1" aria-label="Próximo">${I.right}</button></div></div>
      <div class="rail stg" id="rail">${dest.map(cardHTML).join('')}</div></section>` : ''}

    <section class="band wrap" id="estoque" style="padding-top:${dest.length ? 0 : 80}px"><div class="shead"><div><span class="kick rv">Estoque completo</span><h2 class="split" style="margin-top:14px">Escolha o <span class="gd">seu carro</span></h2><p class="rv">Filtre por categoria, salve seus favoritos e compare antes de vir à loja.</p></div></div>
      <div id="estoque-box">${estoqueHTML()}</div></section>

    <section class="band wrap" style="padding-top:0"><div class="shead"><div><span class="kick rv">Por categoria</span><h2 class="split" style="margin-top:14px">Qual é o <span class="gd">seu tipo?</span></h2></div></div>
      <div class="styles stg">${est.map(([k, v], i) => `<button class="sty" data-a="goestilo" data-v="${k}" style="text-align:left"><i>0${i + 1}</i>${SIL}<b>${v.nome}</b><span>${v.desc} · ${publicas().filter(m => m.estilo === k).length} no pátio</span></button>`).join('')}</div></section>

    <section class="band wrap" style="padding-top:0"><div class="shead"><div><span class="kick rv">Cabe no bolso</span><h2 class="split" style="margin-top:14px">Carros por <span class="gd">faixa de preço</span></h2></div></div>
      <div class="faixas stg">${FX.map(f => { const n = publicas().filter(m => m.preco >= f.min && m.preco < f.max).length; return `<button class="fx" data-a="gofaixa" data-v="${f.id}" style="text-align:left"><small>${n} ${n === 1 ? 'carro' : 'carros'}</small><b>${f.nome}</b><span>Ver carros →</span></button>`; }).join('')}</div></section>

    <section class="band wrap" style="padding-top:0"><div class="shead"><div><span class="kick rv">Para o seu momento</span><h2 class="split" style="margin-top:14px">O carro certo <span class="gd">para você</span></h2></div></div>
      <div class="perfis stg">${PF.map(p => `<button class="pf" data-a="goperfil" data-v="${p.id}" style="text-align:left"><span class="ic">${I[p.icone]}</span><b>${p.nome}</b><span>${(n => n + (n === 1 ? ' opção' : ' opções'))(publicas().filter(p.filtro).length)} →</span></button>`).join('')}</div></section>

    <section class="band wrap" style="padding-top:0"><div class="solu">
      <div class="box rv" id="financiar"><span class="kick">Financiamento e cartão</span><h2>Quanto fica <span class="gold">a parcela?</span></h2><p class="mute">Acelere no simulador. Financiamento em até ${L.financiamento.maxParcelas}x ou cartão em até ${L.cartao.maxParcelas}x.</p>${simHTML()}</div>
      <div class="box troca rv" id="troca"><span class="kick">Seu carro vale como entrada</span><h2>Bora <span class="gold">trocar?</span></h2><p class="mute">Preencha o básico e mande para a loja. A avaliação final é feita com o carro aqui.</p>
        <form id="trocaf">
          <div class="fld full"><label for="tm">Seu carro (marca e modelo)</label><input id="tm" name="modelo" required placeholder="Ex.: Chevrolet Onix LT"></div>
          <div class="fld"><label for="ta">Ano</label><input id="ta" name="ano" inputmode="numeric" maxlength="4" placeholder="2019"></div>
          <div class="fld"><label for="tk">Km</label><input id="tk" name="km" inputmode="numeric" placeholder="60.000"></div>
          <div class="fld sel full"><label for="ti">Interesse</label><select id="ti" name="interesse"><option value="">Ainda não sei</option>${publicas().filter(m => m.status === 'disponivel').map(m => `<option>${esc(m.marca + ' ' + m.modelo)}</option>`).join('')}</select></div>
          <div class="fld full"><label for="to">Estado / observações</label><textarea id="to" name="obs" rows="2" placeholder="Revisões, pneus, detalhes…"></textarea></div>
          <button class="btn wa block full" type="submit">${I.wa}Enviar para avaliação</button>
        </form>
        <p class="fine">Também compramos seu carro à vista. É só mandar fotos, ano e km.</p></div>
    </div></section>

    <section class="band wrap" style="padding-top:0"><div class="shead"><div><span class="kick rv">Simples assim</span><h2 class="split" style="margin-top:14px">Do sonho <span class="gd">à garagem</span></h2></div></div>
      <div class="steps rv" id="steps">
        ${[['Escolha', 'Navegue pelo estoque, salve suas favoritas e compare lado a lado.'], ['Simule', 'Veja a parcela no financiamento ou no cartão e use seu carro como entrada.'], ['Chame', 'Fale com um vendedor no WhatsApp e agende sua visita ou test-drive.'], ['Acelere', 'Documentação resolvida, carro revisado e a chave na sua mão.']]
          .map(([t, p], i) => `<div class="step"><span class="n">0${i + 1}</span><div class="bar"></div><b>${t}</b><p>${p}</p></div>`).join('')}
      </div></section>

    <section class="band wrap" id="clientes" style="padding-top:0"><div class="ig">
      <a class="ig-card rv" href="${L.instagram}" target="_blank" rel="noopener">
        <div class="bgs">${fotos.map(f => `<img src="${thumb(f)}" alt="" loading="lazy">`).join('')}</div>
        <div><span class="kick">Clientes e feedbacks</span><h3>Quem compra,<br>vira família</h3><p>Entregas, eventos e o feedback de quem já realizou o sonho com a gente. Tudo no nosso Instagram.</p><span class="btn pri">${I.ig}Ver no Instagram</span></div>
      </a>
      <div class="ig-side">
        <div class="big-num rv"><b><span data-count="${(L.seguidores / 1000).toFixed(1)}" data-dec="1">0</span> mil</b><span>Seguidores acompanhando<br>${esc(L.instagramUser)}</span>${I.ig}</div>
        <div class="box rv" style="display:flex;flex-direction:column;gap:14px;justify-content:center"><span class="kick">Garantia de procedência</span><h3 style="font:400 34px/1 var(--disp);text-transform:uppercase">Carro revisado,<br>documento em dia</h3><p class="mute">Todo carro passa por vistoria antes da entrega. Pergunte o histórico de qualquer anúncio.</p></div>
      </div>
    </div></section>

    <section class="band wrap" id="duvidas" style="padding-top:0"><div class="faq">
      <div><span class="kick rv">Dúvidas</span><h2 class="split" style="margin-top:14px">Pergunta <span class="gd">que a gente responde</span></h2><p class="mute rv" style="margin:18px 0 26px">Não achou sua dúvida? Chama no WhatsApp que a gente explica.</p><a class="btn wa rv" href="${wa('Olá! Tenho uma dúvida antes de comprar.')}" target="_blank" rel="noopener">${I.wa}Perguntar</a></div>
      <div class="acc stg">${window.FAQ.map(([q, a], i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(q)}<i></i></summary><p class="ans">${esc(a)}</p></details>`).join('')}</div>
    </div></section>

    <section class="band wrap" id="loja" style="padding-top:0"><div class="visit">
      <div class="box rv"><span class="kick">Venha conhecer</span><h2 style="font-size:clamp(38px,5vw,60px)">Horário <span class="gold">da loja</span></h2>
        <span class="open-now ${abertoAgora() ? '' : 'closed'}"><i></i>${abertoAgora() ? 'Aberto agora' : 'Fechado agora'}</span>
        <ul class="hours">${L.horario.map(([dd, h], i) => `<li class="${i === diaIdx ? 'today' : ''}"><span>${esc(dd)}</span><b>${esc(h)}</b></li>`).join('')}</ul>
        <div class="hero-ctas" style="margin-top:24px"><a class="btn pri" href="${wa('Olá! Quero agendar uma visita na loja.')}" target="_blank" rel="noopener">${I.cal}Agendar visita</a></div></div>
      <div class="map rv"><iframe title="Mapa da GIH Autos" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(L.mapsQuery)}&output=embed"></iframe>
        <div class="pin"><div><b>${esc(L.nome)}</b><span>${esc(L.endereco)}</span></div><a class="btn sm pri" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(L.mapsQuery)}" target="_blank" rel="noopener">${I.pin}Como chegar</a></div></div>
    </div></section>

    ${rec.length ? `<section class="band wrap" style="padding-top:0"><div class="shead"><div><span class="kick rv">Fica salvo só neste aparelho</span><h2 class="split" style="margin-top:14px">Vistas <span class="gd">recentemente</span></h2></div></div><div class="rail stg">${rec.map(cardHTML).join('')}</div></section>` : ''}
    </main>` + footer();
  }

  /* ---------------- PÁGINA DO CARRO ---------------- */
  let galIdx = 0, viewer = null;
  function motoPage(id) {
    const m0 = byId(id), m = m0 && m0.status !== 'preparando' ? m0 : null;
    const parecidos = publicas().filter(x => x.id !== id && (x.estilo === m?.estilo || Math.abs(x.preco - (m?.preco || 0)) < 15000)).slice(0, 4);
    const mais = `<section class="sec band" style="padding-top:0"><div class="shead"><div><span class="kick">Você também pode curtir</span><h2 style="margin-top:14px">Parecidos <span class="gold">no pátio</span></h2></div><a class="link" href="#/sec/estoque">Estoque completo ${I.arrow}</a></div><div class="grid stg">${parecidos.map(cardHTML).join('')}</div></section>`;
    if (!m) return header() + `<main class="wrap"><div class="notice"><span class="kick">Ops</span><h2>Esse carro não está mais aqui</h2><p class="mute">O anúncio pode ter sido retirado. Veja os que estão no pátio agora.</p></div>${mais}</main>` + footer();

    recentes = [id].concat(recentes.filter(x => x !== id)).slice(0, 10); store.set('recentes', recentes);
    galIdx = 0;
    const vendido = m.status === 'vendido';
    const on = favs.includes(m.id);
    const tem360 = m.frames360 && m.frames360.length > 1;
    const spec = [['Marca', m.marca], ['Modelo', m.modelo], ['Versão', m.versao], ['Ano', m.ano], ['Quilometragem', num(m.km) + ' km'], ['Motor', m.motor], ['Câmbio', m.cambio], ['Combustível', m.combustivel], ['Categoria', EST[m.estilo].nome], ['Cor', m.cor], ['Portas', m.portas], ['Final da placa', m.placa]];
    const nome = `${m.marca} ${m.modelo} ${m.versao} ${m.ano}`;
    const dias = []; for (let i = 1; dias.length < 6 && i < 40; i++) { const d = new Date(); d.setDate(d.getDate() + i); if (EXP[d.getDay()] && !feriado(d)) dias.push(d); }

    return header() + `<main class="wrap">
      <nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a><i></i><a href="#/sec/estoque">Estoque</a><i></i><button data-a="goestilo" data-v="${m.estilo}">${EST[m.estilo].nome}</button><i></i><span style="color:var(--txt)">${esc(m.marca + ' ' + m.modelo)}</span></nav>
      ${vendido ? `<div class="box" style="margin-bottom:20px;border-color:var(--bad)"><span class="kick" style="color:var(--bad)">Vendido</span><p style="margin-top:8px">Esse já foi para a garagem de um novo dono. Veja os parecidos logo abaixo ou peça para a gente encontrar um igual.</p></div>` : ''}
      <div class="pdp">
        <div class="gal">
          <div class="gal-main" id="galmain">${galSlide(m)}</div>
          ${m.fotos.length > 1 ? `<div class="gal-dots" id="galdots" aria-hidden="true">${m.fotos.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}
          ${m.fotos.length > 1 ? `<div class="gal-nav"><button data-a="gal" data-d="-1" aria-label="Foto anterior">${I.left}</button><button data-a="gal" data-d="1" aria-label="Próxima foto">${I.right}</button></div>` : ''}
          ${m.fotos.length > 1 || tem360 ? `<div class="thumbs" id="thumbs">${m.fotos.map((f, i) => `<button data-a="galto" data-i="${i}" class="${i === 0 ? 'on' : ''}" aria-label="Foto ${i + 1}"><img src="${thumb(f)}" alt=""></button>`).join('')}</div>` : ''}
        </div>
        <aside class="side">
          <div><span class="kick">${m.status === 'reservado' ? 'Reservado' : vendido ? 'Vendido' : 'Disponível'} · ${EST[m.estilo].nome}</span>
          <h1>${esc(m.marca)}<br><span class="gold">${esc(m.modelo)}</span></h1><p class="vs">${esc(m.versao)}</p></div>
          <div class="quick"><div><small>Ano</small><b>${m.ano}</b></div><div><small>Km</small><b>${num(m.km)}</b></div><div><small>Motor</small><b>${esc(m.motor)}</b></div></div>
          <div class="price-box"><small>Preço à vista</small><b>${brl(m.preco)}</b>
            ${vendido ? '' : `<div class="alt"><span>${L.financiamento.maxParcelas}x de <em>${brl(parcelaFin(m))}</em>*</span><span>ou ${L.cartao.maxParcelas}x de <em>${brl(parcelaCartao(m))}</em> no cartão*</span></div>`}</div>
          <div class="acts">
            ${vendido ? `<a class="btn wa block" target="_blank" rel="noopener" href="${wa(`Olá! Vi que o ${nome} foi vendido. Vocês conseguem um parecido para mim?`)}">${I.wa}Quero um parecido</a>`
              : `<a class="btn wa block" data-track="wa" target="_blank" rel="noopener" href="${wa(`Olá! Tenho interesse no ${nome} de ${brl(m.preco)} que vi no site. Ainda está disponível?`)}">${I.wa}Tenho interesse</a>`}
            <div class="row"><a class="btn" href="#fsim" data-a="tosim">Simular parcela</a><button class="ico-btn fav ${on ? 'on' : ''}" style="position:static" data-a="fav" data-id="${m.id}" aria-pressed="${on}" aria-label="Favoritar">${I.heart}</button><button class="ico-btn" data-a="share" aria-label="Compartilhar">${I.share}</button></div>
          </div>
          ${vendido ? '' : `<div class="box" id="agenda" style="padding:20px"><span class="kick">Agende visita ou test-drive</span>
            <div class="sched" id="sdias">${dias.map((d, i) => `<button data-a="sdia" data-v="${d.toISOString().slice(0, 10)}" class="${i === 0 ? 'on' : ''}"><small>${d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</small>${d.getDate()}/${d.getMonth() + 1}</button>`).join('')}</div>
            <div class="sched" id="sper"><button data-a="sper" data-v="manhã" class="on">Manhã</button><button data-a="sper" data-v="tarde">Tarde</button></div>
            <a class="btn pri block" id="agwa" data-track="wa" target="_blank" rel="noopener">${I.cal}Agendar pelo WhatsApp</a></div>`}
        </aside>
      </div>

      <section class="sec"><div class="shead" style="margin-bottom:20px"><div><span class="kick">Gire o carro</span><h2 style="margin-top:14px">Visão <span class="gold">360°</span></h2></div></div>
        <div class="v360" id="v360">${tem360 ? `<span class="hint">${I.swipe}Arraste para girar</span>` : `<div class="v360-soon"><div class="turn">${I.carro}</div><h3>360° chegando</h3><p class="mute">Em breve você vai poder girar este carro e ver cada detalhe, como se estivesse na loja. Enquanto isso, peça um vídeo no WhatsApp.</p><a class="btn sm wa" style="margin-top:16px" target="_blank" rel="noopener" href="${wa(`Olá! Pode me mandar um vídeo do ${nome}?`)}">${I.wa}Pedir vídeo</a></div>`}</div></section>

      ${m.opcionais.length ? `<section class="sec"><h2>Opcionais e <span class="gold">acessórios</span></h2><div class="opc stg">${m.opcionais.map(o => `<span>${esc(o)}</span>`).join('')}</div></section>` : ''}
      <section class="sec"><h2>Ficha <span class="gold">técnica</span></h2><dl class="spec">${spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v) || '—'}</dd></div>`).join('')}</dl></section>
      <section class="sec" style="max-width:820px"><h2>Sobre <span class="gold">este carro</span></h2><p style="font-size:18px;color:#d3dae3">${esc(m.descricao)}</p></section>
      ${vendido ? '' : `<section class="sec box" id="fsim"><span class="kick">Financiamento e cartão</span><h2>Quanto fica <span class="gold">a parcela?</span></h2>${simHTML(m)}</section>`}
      ${mais}
    </main>
    ${vendido ? '' : `<div class="buybar" id="buybar" aria-hidden="true"><div class="bb-p"><small>${esc(m.modelo)} ${m.ano}</small><b>${brl(m.preco)}</b></div><a class="btn sm ghost" href="#agenda" data-a="toagenda">${I.cal}Test-drive</a><a class="btn sm wa" data-track="wa" target="_blank" rel="noopener" href="${wa(`Olá! Tenho interesse no ${nome} de ${brl(m.preco)} que vi no site. Ainda está disponível?`)}">${I.wa}Tenho interesse</a></div>`}` + footer();
  }
  function galSlide(m) {
    if (!m.fotos.length) return fotoHTML(m, true);
    return `<img src="${img(m.fotos[galIdx])}" alt="${esc(m.marca + ' ' + m.modelo)}, foto ${galIdx + 1} de ${m.fotos.length}">`;
  }
  function agendaUpdate(m) {
    const a = $('#agwa'); if (!a) return;
    const d = $('#sdias .on'), p = $('#sper .on');
    const dt = new Date(d.dataset.v + 'T12:00:00');
    a.href = wa(`Olá! Quero agendar uma visita para ver o ${m.marca} ${m.modelo} ${m.ano} no dia ${dt.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}, de ${p.dataset.v}.`);
  }

  /* ---------------- favoritos ---------------- */
  function favRender() {
    const b = $('#favbody'); if (!b) return;
    const lst = favs.map(byId).filter(Boolean);
    $('#favn').textContent = lst.length; $('#favn').classList.toggle('on', lst.length > 0);
    if (!lst.length) { b.innerHTML = `<div class="empty" style="padding:40px 16px"><h3>Nenhum salvo</h3><p class="mute">Toque no coração de qualquer carro para salvar e comparar aqui.</p></div>`; return; }
    const best = (k, min) => { const v = lst.map(m => m[k]); return min ? Math.min(...v) : Math.max(...v); };
    const linhas = [['Preço', 'preco', true, brl], ['Ano', 'ano', false, x => x], ['Km', 'km', true, x => num(x)], ['Motor', 'motor', false, x => x]];
    b.innerHTML = lst.map(m => `<a class="mini" href="#/carro/${m.id}" data-a="favs-close"><span class="ph">${fotoHTML(m)}</span><span><b>${esc(m.marca + ' ' + m.modelo)}</b><span>${brl(m.preco)}</span></span><button class="ico-btn fav on" style="position:static;width:38px;height:38px" data-a="fav" data-id="${m.id}" aria-label="Remover">${I.x}</button></a>`).join('')
      + (lst.length > 1 ? `<h3 style="margin-top:18px">Comparar</h3><div style="overflow-x:auto"><table class="cmp"><tr><th></th>${lst.map(m => `<th>${esc(m.modelo)}</th>`).join('')}</tr>${linhas.map(([t, k, min, f]) => `<tr><th>${t}</th>${lst.map(m => `<td class="${m[k] === best(k, min) ? 'best' : ''}">${f(m[k])}</td>`).join('')}</tr>`).join('')}</table></div>` : '')
      + `<a class="btn wa block" style="margin-top:12px" target="_blank" rel="noopener" href="${wa('Olá! Salvei estes carros no site: ' + lst.map(m => `${m.marca} ${m.modelo} ${m.ano}`).join(', ') + '. Pode me ajudar a escolher?')}">${I.wa}Mandar lista para a loja</a>`;
  }
  function toggleFav(id) {
    const had = favs.includes(id);
    favs = had ? favs.filter(x => x !== id) : favs.concat(id);
    store.set('favs', favs);
    $$(`.fav[data-id="${id}"]`).forEach(b => { b.classList.toggle('on', !had); b.setAttribute('aria-pressed', String(!had)); });
    favRender();
    toast(had ? 'Removido dos favoritos' : 'Salvo nos favoritos ♥');
  }

  /* ---------------- toast ---------------- */
  let tt;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2200); }

  /* ---------------- animações ---------------- */
  let io;
  function observe(root) {
    if (!io) io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      $$('[data-count]', e.target).forEach(countUp);
      if (e.target.matches('[data-count]')) countUp(e.target);
    }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    $$('.rv,.stg,.split,.steps,.big-num,[data-count]', root).forEach(el => io.observe(el));
  }
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = RM ? 1 : 1600;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = (to * e).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function splitWords(root) {
    $$('.split', root).forEach(h => {
      if (h.dataset.sp) return; h.dataset.sp = 1;
      const walk = node => Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { frag.append(' '); return; } const o = document.createElement('span'); o.className = 'w'; const i = document.createElement('span'); i.textContent = w; o.append(i); frag.append(o); });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
      walk(h);
      $$('.w>span', h).forEach((s, i) => (s.style.transitionDelay = i * 0.07 + 's'));
    });
  }
  function bindTilt(root) {
    if (!FINE || RM) return;
    $$('[data-tilt]', root).forEach(c => {
      if (c.dataset.tb) return; c.dataset.tb = 1;
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`; });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }
  function bindMagnet() {
    if (!FINE || RM) return;
    $$('.btn.pri,.btn.wa').forEach(b => {
      if (b.dataset.mg) return; b.dataset.mg = 1;
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* scroll: header, progresso, parallax */
  let lastY = 0, ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      $('#progress i').style.transform = `scaleX(${h > 0 ? y / h : 0})`;
      const hdr = $('#hdr');
      if (hdr) { hdr.classList.toggle('solid', y > 40); hdr.classList.toggle('hide', y > 500 && y > lastY && !$('#mnav.on')); }
      if (!RM) {
        const bg = $('#herobg'); if (bg && y < innerHeight * 1.2) bg.style.transform = `scale(1.12) translateY(${y * 0.25}px)`;
        const g = $('#giant'); if (g && y < innerHeight * 1.2) g.style.transform = `translate(calc(-50% - ${y * 0.4}px),-50%)`;
      }
      // seção ativa no menu
      const secs = ['estoque', 'financiar', 'troca', 'loja', 'duvidas'];
      let cur = ''; secs.forEach(s => { const el = document.getElementById(s); if (el && el.getBoundingClientRect().top < innerHeight * 0.4) cur = s; });
      $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.sec === cur));
      lastY = y; ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  if (FINE && !RM) addEventListener('pointermove', e => { const c = $('#cursor'); c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });

  /* ---------------- roteador ---------------- */
  function route() {
    if (!booted) return;
    const h = location.hash.replace(/^#\/?/, '');
    const [p, a] = h.split('/');
    if (viewer) { viewer.destroy(); viewer = null; }
    document.body.classList.remove('lock');
    if (p === 'carro' && a) {
      app.innerHTML = motoPage(decodeURIComponent(a));
      const m0 = byId(decodeURIComponent(a)), m = m0 && m0.status !== 'preparando' ? m0 : null;
      document.title = m ? `${m.marca} ${m.modelo} ${m.ano} | GIH Autos` : 'Carro não encontrado | GIH Autos';
      scrollTo(0, 0);
      if (m && m.frames360 && m.frames360.length > 1) viewer = window.Viewer360.mount($('#v360'), m.frames360.map(img));
      if (m) { agendaUpdate(m); bindSwipe(); bindBuybar(); if (window.GIH) window.GIH.track(m.id, 'v'); }
      enter();
    } else {
      const jaHome = app.dataset.view === 'home';
      if (!jaHome) { app.innerHTML = home(); enter(); }
      document.title = 'GIH Autos | Loja de Carros';
      if (p === 'sec' && a) {
        requestAnimationFrame(() => { const el = document.getElementById(a); if (el) el.scrollIntoView({ behavior: jaHome && !RM ? 'smooth' : 'auto', block: 'start' }); });
      } else if (!jaHome) scrollTo(0, 0);
      if (jaHome) { onScroll(); return; }
    }
    app.dataset.view = p === 'carro' ? 'moto' : 'home';
    after();
  }
  function enter() {
    if (RM) return;
    app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
  }
  /* barra fixa de compra no celular (página do carro) */
  let bbio;
  function bindBuybar() {
    const bb = $('#buybar'), acts = $('.side .acts'); if (!bb || !acts) return;
    document.body.classList.add('has-bb');
    if (bbio) bbio.disconnect();
    bbio = new IntersectionObserver(([en]) => { const on = !en.isIntersecting && en.boundingClientRect.top < 0; bb.classList.toggle('on', on); bb.setAttribute('aria-hidden', String(!on)); });
    bbio.observe(acts);
  }
  /* fotos aparecem suavemente quando terminam de carregar */
  function markImgs(root) { $$('.card .ph img, .gal-main img, .mini .ph img', root).forEach(i => { if (i.complete && i.naturalWidth) i.classList.add('ok'); }); }
  document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.add('ok'); }, true);
  document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.classList.add('ok', 'err'); }, true);
  function after() {
    if (app.dataset.view !== 'moto') { document.body.classList.remove('has-bb'); if (bbio) { bbio.disconnect(); bbio = null; } }
    splitWords(app); observe(app); bindTilt(app); bindMagnet(); favRender(); onScroll(); markImgs(app);
    if ($('#sim')) simUpdate();
    if ($('#loader').classList.contains('out')) document.body.classList.add('ready');
  }
  addEventListener('hashchange', route);

  /* ---------------- eventos ---------------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-a]'); if (!t) return;
    const a = t.dataset.a, v = t.dataset.v;
    switch (a) {
      case 'fav': e.preventDefault(); e.stopPropagation(); toggleFav(t.dataset.id); break;
      case 'favs': { const d = $('#drawer'); const on = !d.classList.contains('on'); d.classList.toggle('on', on); d.setAttribute('aria-hidden', String(!on)); document.body.classList.toggle('lock', on); break; }
      case 'favs-close': $('#drawer').classList.remove('on'); document.body.classList.remove('lock'); break;
      case 'menu': { const n = $('#mnav'); const on = !n.classList.contains('on'); n.classList.toggle('on', on); n.setAttribute('aria-hidden', String(!on)); document.body.classList.toggle('lock', on); break; }
      case 'mclose': $('#mnav').classList.remove('on'); document.body.classList.remove('lock'); break;
      case 'estilo': F.estilo = v; F.limite = 8; refreshEstoque(); break;
      case 'goestilo': Object.assign(F, { estilo: v, faixa: '', perfil: '', limite: 8 }); irEstoque(); break;
      case 'gofaixa': Object.assign(F, { faixa: v, estilo: '', perfil: '', limite: 8 }); irEstoque(); break;
      case 'goperfil': Object.assign(F, { perfil: v, estilo: '', faixa: '', limite: 8 }); irEstoque(); break;
      case 'rmf': F[t.dataset.k] = ''; syncBusca(); refreshEstoque(); break;
      case 'limpar': Object.assign(F, { q: '', marca: '', estilo: '', faixa: '', ano: '', perfil: '', limite: 8 }); syncBusca(); refreshEstoque(); break;
      case 'mais': F.limite += 8; refreshEstoque(); break;
      case 'rail': { const r = t.closest('section').querySelector('.rail'); r.scrollBy({ left: +t.dataset.d * r.clientWidth * 0.8, behavior: 'smooth' }); break; }
      case 'simmodo': SIM.modo = v; simUpdate(); break;
      case 'simn': SIM.n = +v; simUpdate(); break;
      case 'gal': galGo(+t.dataset.d, true); break;
      case 'galto': galGo(+t.dataset.i, false); break;
      case 'toagenda': e.preventDefault(); { const ag = $('#agenda'); if (ag) { ag.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); ag.classList.remove('flash'); void ag.offsetWidth; ag.classList.add('flash'); } } break;
      case 'sdia': case 'sper': $$(`[data-a="${a}"]`).forEach(b => b.classList.toggle('on', b === t)); agendaUpdate(byId(location.hash.split('/')[2])); break;
      case 'tosim': e.preventDefault(); $('#fsim').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); break;
      case 'share': {
        const url = location.href, title = document.title;
        if (navigator.share) navigator.share({ title, url }).catch(() => {});
        else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('Link copiado!'), () => toast('Copie o link na barra do navegador'));
        break;
      }
    }
  });
  function galGo(n, rel) {
    const m = byId(decodeURIComponent(location.hash.split('/')[2] || '')); if (!m || m.fotos.length < 2) return;
    const prev = galIdx;
    galIdx = rel ? (galIdx + n + m.fotos.length) % m.fotos.length : n;
    if (galIdx === prev) return;
    const box = $('#galmain'); box.dataset.dir = (rel ? n : galIdx - prev) > 0 ? 'next' : 'prev';
    box.innerHTML = galSlide(m);
    $$('#thumbs button').forEach((b, i) => b.classList.toggle('on', i === galIdx));
    const dots = $('#galdots'); if (dots) $$('i', dots).forEach((d, i) => d.classList.toggle('on', i === galIdx));
  }
  function bindSwipe() {
    const g = $('#galmain'); if (!g || g.dataset.sw) return; g.dataset.sw = 1;
    let x0 = null, y0 = 0;
    g.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    g.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) galGo(dx < 0 ? 1 : -1, true);
    }, { passive: true });
  }
  /* cliques no WhatsApp por carro (aparecem no painel) */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-track]'); if (!t) return;
    const id = decodeURIComponent(location.hash.split('/')[2] || '');
    if (id && window.GIH) window.GIH.track(id, 'wa');
  });
  function irEstoque() {
    syncBusca();
    if (app.dataset.view === 'home') { refreshEstoque(true); history.replaceState(null, '', '#/sec/estoque'); }
    else location.hash = '#/sec/estoque';
  }
  function syncBusca() {
    const f = $('#busca'); if (!f) return;
    f.q.value = F.q; f.marca.value = F.marca; f.faixa.value = F.faixa; f.ano.value = F.ano;
  }
  document.addEventListener('submit', e => {
    if (e.target.id === 'busca') {
      e.preventDefault();
      const f = e.target; Object.assign(F, { q: f.q.value.trim(), marca: f.marca.value, faixa: f.faixa.value, ano: f.ano.value, limite: 8 });
      refreshEstoque(true);
    }
    if (e.target.id === 'trocaf') {
      e.preventDefault();
      const f = e.target;
      const msg = `Olá! Quero avaliar meu carro na troca:\n• Carro: ${f.modelo.value}\n• Ano: ${f.ano.value || '—'}\n• Km: ${f.km.value || '—'}\n• Interesse: ${f.interesse.value || 'ainda não sei'}\n• Obs.: ${f.obs.value || '—'}`;
      window.open(wa(msg), '_blank', 'noopener');
    }
  });
  document.addEventListener('input', e => {
    const c = e.target.dataset.c; if (!c) return;
    if (c === 'simvalor') { SIM.valor = +e.target.value; SIM.carroId = ''; const s = $('#simmoto'); if (s) s.value = ''; simUpdate(); }
    if (c === 'siment') { SIM.entrada = +e.target.value; simUpdate(); }
  });
  document.addEventListener('change', e => {
    const c = e.target.dataset.c; if (!c) return;
    if (c === 'ord') { F.ord = e.target.value; refreshEstoque(); }
    if (c === 'simmoto') { const m = byId(e.target.value); SIM.carroId = m ? m.id : ''; if (m) SIM.valor = m.preco; simUpdate(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    $('#drawer')?.classList.remove('on'); $('#mnav')?.classList.remove('on'); document.body.classList.remove('lock');
  });
  addEventListener('resize', () => { if ($('#sim')) simUpdate(); });

  /* ---------------- start ---------------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  $('.ld-emblem').innerHTML = EMBLEM;
  let booted = false;
  const boot = lista => { M = lista; booted = true; route(); };
  (window.GIH ? window.GIH.estoque() : Promise.resolve(M)).then(boot, () => boot(M));
  /* se a loja mudar o estoque no painel (outra aba), o site atualiza sozinho */
  addEventListener('storage', e => {
    if (e.key !== 'ga_rev' || !window.GIH) return;
    window.GIH.estoque().then(lista => { M = lista; app.dataset.view = ''; route(); });
  });
  const hideLoader = () => setTimeout(() => { $('#loader').classList.add('out'); document.body.classList.add('ready'); setTimeout(() => $$('.hero [data-count]').forEach(countUp), 600); if ($('#sim')) simUpdate(); }, RM ? 0 : 450);
  if (document.readyState === 'complete') hideLoader(); else addEventListener('load', hideLoader);
})();
