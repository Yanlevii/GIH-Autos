/* =========================================================
   GIH AUTOS — aplicação
   Rotas por hash:  #/  (início)   #/carro/<id>   #/sec/<secao>
   A página carro/<id>/ (ferramentas/gerar-paginas.mjs) é este mesmo
   site abrindo direto no carro, com título e foto próprios.
   ========================================================= */
(function () {
  'use strict';
  const L = window.LOJA; let M = window.ESTOQUE; const EST = window.ESTILOS, FX = window.FAIXAS, PF = window.PERFIS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- utilidades (o resto mora em comum.js) ---------------- */
  const { esc, brl, brl2, num, sem, pmt, entrada, parcelaFin, parcelaCartao, aConfirmar, exemplo, nome, nomeCompleto, estiloNome, ehNovo, img, thumb, encaixa, I, SIL, CHECK, fotoHTML } = window.UI;
  const mil = n => (n / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const wa = msg => `https://wa.me/${L.whatsapp}?text=${encodeURIComponent(msg)}`;
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ga_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ga_' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } },
  };
  const publicas = () => M.filter(m => m.status !== 'vendido' && m.status !== 'preparando');
  const byId = id => M.find(m => m.id === id);
  /* carro da página estática (carro/<id>/), quando o endereço não diz outra coisa */
  const RAIZ = document.documentElement, FIXO = RAIZ.dataset.carro || '';
  const rota = () => location.hash ? location.hash.replace(/^#\/?/, '') : FIXO && /\/carro\//.test(location.pathname) ? 'carro/' + encodeURIComponent(FIXO) : '';
  const idAtual = () => { const [p, a] = rota().split('/'); return p === 'carro' && a ? decodeURIComponent(a) : ''; };
  /* endereço para compartilhar: a página própria do carro, se ela existir */
  const linkDe = id => (RAIZ.dataset.paginas || '').split(' ').includes(id) ? new URL(`carro/${encodeURIComponent(id)}/`, document.baseURI).href : new URL('#/carro/' + encodeURIComponent(id), document.baseURI).href;
  const montagem = () => publicas().some(m => aConfirmar(m).length);

  let favs = store.get('favs', []);
  let recentes = store.get('recentes', []);
  const F = { q: '', marca: '', estilo: '', faixa: '', ano: '', perfil: '', ord: 'destaque', limite: 0 };
  const PASSO = () => innerWidth < 640 ? 6 : 8;   // carros por vez: menos rolagem no celular
  F.limite = PASSO();

  /* logo oficial da GIH Autos */
  const EMBLEM = `<img src="assets/img/icons/logo-192.webp" alt="" width="96" height="96" style="width:100%;height:100%;display:block;border-radius:50%">`;

  const cardHTML = m => window.UI.cardHTML(m, { fav: favs.includes(m.id) });

  /* ---------------- filtros ---------------- */
  function filtrar() {
    let r = publicas();
    if (F.q) {
      const termos = sem(F.q).split(/\s+/).filter(Boolean);
      r = r.filter(m => { const alvo = sem([m.marca, m.modelo, m.versao, estiloNome(m), m.cambio, m.combustivel, m.cor, m.ano, m.motor].join(' ')); return termos.every(t => alvo.includes(t)); });
    }
    if (F.marca) r = r.filter(m => m.marca === F.marca);
    if (F.estilo) r = r.filter(m => m.estilo === F.estilo);
    if (F.faixa) { const f = FX.find(x => x.id === F.faixa); r = r.filter(m => m.preco >= f.min && m.preco < f.max); }
    if (F.ano) r = r.filter(m => m.ano >= +F.ano);
    if (F.perfil) { const p = PF.find(x => x.id === F.perfil); r = r.filter(p.filtro); }
    const o = {
      destaque: (a, b) => (!!b.fotos.length - !!a.fotos.length) || (ehNovo(b) - ehNovo(a)) || (!!b.destaque - !!a.destaque) || (a.status === 'reservado') - (b.status === 'reservado') || b.ano - a.ano,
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
    return `${montagem() ? `<p class="aviso-ex"><b>Vitrine de demonstração.</b> Carros com o selo “Exemplo” servem só para mostrar o site: preço, ano e km ainda não foram confirmados pela loja.</p>` : ''}<div class="filters"><button class="chip ${!F.estilo ? 'on' : ''}" data-a="estilo" data-v="">Todos</button>${chips}</div>
      <div class="toolbar">
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="count"><b>${r.length}</b> ${r.length === 1 ? 'carro encontrado' : 'carros encontrados'}</span>
        <div class="active-f">${ativos.map(([k, t]) => `<button data-a="rmf" data-k="${k}" aria-label="Remover filtro ${esc(t)}">${esc(t)} ✕</button>`).join('')}${ativos.length > 1 ? '<button data-a="limpar">Limpar tudo</button>' : ''}</div></div>
        <div class="fld sel"><label for="ord">Ordenar</label><select id="ord" data-c="ord">
          ${[['destaque', 'Destaques'], ['menor', 'Menor preço'], ['maior', 'Maior preço'], ['km', 'Menor km'], ['novo', 'Mais novos']].map(([v, t]) => `<option value="${v}" ${F.ord === v ? 'selected' : ''}>${t}</option>`).join('')}
        </select></div>
      </div>
      <div class="grid stg" id="grid">${vis.length ? vis.map(cardHTML).join('') : `<div class="empty"><h3>Nenhum carro com esses filtros</h3><p class="mute">Tire algum filtro ou chame a gente: se não estiver no pátio, a gente procura para você.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap"><button class="btn sm" data-a="limpar">Limpar filtros</button><a class="btn sm wa" target="_blank" rel="noopener" href="${wa('Olá! Estou procurando um carro e não achei no site. Vocês conseguem encontrar para mim?')}">${I.wa}Encomendar carro</a></div></div>`}</div>
      ${r.length > F.limite ? `<div class="more"><button class="btn" data-a="mais">Ver mais ${Math.min(PASSO(), r.length - F.limite)} ${Math.min(PASSO(), r.length - F.limite) === 1 ? 'carro' : 'carros'} ${I.arrow}</button></div>` : ''}`;
  }
  /* ao filtrar, os carros se apagam e os novos aparecem no lugar, sem pulo */
  let trocando;
  function refreshEstoque(scroll) {
    const box = $('#estoque-box'); if (!box) return;
    const antes = $$('.card .cover', box).map(a => a.getAttribute('href'));
    const pinta = () => {
      box.innerHTML = estoqueHTML();
      const g = $('#grid', box); g.classList.add('in', 'calmo');
      $$('.card', g).forEach(c => { if (!antes.includes($('.cover', c).getAttribute('href'))) c.classList.add('chega'); });
      if (!antes.length || !$('.card', g)) g.classList.add('chega');
      observe(box); bindTilt(box); markImgs(box);
    };
    clearTimeout(trocando);
    const g0 = $('#grid', box);
    if (RM || !g0) pinta();
    else {
      const vao = filtrar().slice(0, F.limite).map(m => '#/carro/' + encodeURIComponent(m.id));
      $$('.card', g0).forEach(c => { if (!vao.includes($('.cover', c).getAttribute('href'))) c.classList.add('sai'); });
      trocando = setTimeout(pinta, $('.sai', g0) ? 170 : 0);
    }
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
          <div><h4>Loja</h4><ul><li><a href="#/sec/financiar">Financiamento</a></li><li><a href="#/sec/troca">Seu carro na troca</a></li><li><a href="#/sec/loja">Horário e endereço</a></li><li><a href="#/sec/duvidas">Dúvidas</a></li></ul></div>
          <div><h4>Contato</h4><ul><li><a href="${wa('Olá, GIH Autos!')}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="${L.instagram}" target="_blank" rel="noopener">${esc(L.instagramUser)}</a></li><li><a href="${L.linktree}" target="_blank" rel="noopener">Linktree</a></li>${(L.telefones || []).map(t => `<li><a href="tel:+55${t.replace(/\D/g, '')}">${esc(t)}</a></li>`).join('')}<li><span class="mute">${esc(L.endereco)}</span></li></ul></div>
        </div>
        <div class="giant" aria-hidden="true">GIH AUTOS</div>
        <div class="bot"><span>© ${new Date().getFullYear()} ${esc(L.nome)}. Todos os direitos reservados.${L.cnpj ? ` CNPJ ${esc(L.cnpj)}.` : ''}</span><button class="mute" id="medlink" data-a="medir">Contagem de visitas</button><span>*Parcelas estimadas com taxa de referência. Sujeito a análise de crédito.</span></div>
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
      <path id="tfill" d="${arc(130, 130, 112, -210, 30)}" fill="none" stroke="url(#tg) #3b8ee8" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" style="transition:stroke-dashoffset 1.1s cubic-bezier(.34,1.56,.64,1)"/>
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
  /* o relógio que vale é o da loja, não o do aparelho de quem visita */
  const EXP = L.expediente;
  function agoraLoja() {
    const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: L.fuso, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date()).forEach(x => { p[x.type] = +x.value; });
    return { dia: new Date(p.year, p.month - 1, p.day, 12), h: p.hour + p.minute / 60 };
  }
  /* feriados fixos (nacionais, Ceará e Fortaleza): sem agendamento nesses dias */
  const FERIADOS = L.feriados || ['01-01', '03-19', '03-25', '04-21', '05-01', '08-15', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
  const feriado = d => FERIADOS.includes(String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));
  const abre = d => feriado(d) ? null : EXP[d.getDay()] || null;
  function abertoAgora() { const { dia, h } = agoraLoja(), e = abre(dia); return !!e && h >= e[0] && h < e[1]; }
  /* próximos dias em que a loja abre, a partir de amanhã, e os períodos de cada um */
  function diasVisita() { const { dia } = agoraLoja(), r = []; for (let i = 1; r.length < 6 && i < 40; i++) { const d = new Date(dia); d.setDate(d.getDate() + i); if (abre(d)) r.push(d); } return r; }
  const periodos = d => { const e = abre(d) || [8, 18]; return [['manhã', 'Manhã', e[0] < 12], ['tarde', 'Tarde', e[1] > 13]].filter(x => x[2]); };

  /* ---------------- ache do seu jeito: tipo, preço ou momento, num bloco só ---------------- */
  const ACHAR = [['tipo', 'Tipo'], ['preco', 'Preço'], ['momento', 'Momento']];
  let achar = 'tipo';
  const qtd = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
  function acharHTML() {
    const P = publicas();
    if (achar === 'preco') return `<div class="faixas stg in">${FX.map(f => { const n = P.filter(m => m.preco >= f.min && m.preco < f.max).length; return `<button class="fx" data-a="gofaixa" data-v="${f.id}" style="text-align:left" ${n ? '' : 'disabled'}><small>${n ? qtd(n, 'carro', 'carros') : 'nenhum agora'}</small><b>${f.nome}</b><span>${n ? 'Ver carros →' : '&nbsp;'}</span></button>`; }).join('')}</div>`;
    if (achar === 'momento') return `<div class="perfis stg in">${PF.map(p => [p, P.filter(p.filtro).length]).filter(x => x[1]).map(([p, n]) => `<button class="pf" data-a="goperfil" data-v="${p.id}" style="text-align:left"><span class="ic">${I[p.icone]}</span><b>${p.nome}</b><span>${qtd(n, 'opção', 'opções')} →</span></button>`).join('')}</div>`;
    return `<div class="styles stg in">${Object.entries(EST).map(([k, v]) => [k, v, P.filter(m => m.estilo === k).length]).filter(x => x[2]).map(([k, v, n], i) => `<button class="sty" data-a="goestilo" data-v="${k}" style="text-align:left"><i>0${i + 1}</i>${SIL}<b>${v.nome}</b><span>${v.desc} · ${n} no pátio</span></button>`).join('')}</div>`;
  }
  function pilula(seg) { const on = $('button.on', seg), p = $('.pill', seg); if (on && p) { p.style.left = on.offsetLeft + 'px'; p.style.width = on.offsetWidth + 'px'; } }

  /* ---------------- HOME ---------------- */
  const destaqueHero = () => publicas().find(m => m.destaque && m.fotos.length && m.status === 'disponivel') || publicas().find(m => m.fotos.length) || null;
  const heroCard = m => m ? `<a class="hero-card fade-up d4" href="#/carro/${m.id}"><img src="${thumb(m.fotos[0])}" alt=""><div><small>Destaque da semana</small><strong>${esc(nome(m))}</strong><span>${brl(m.preco)}</span></div></a>` : '';
  function home() {
    const hero = destaqueHero();
    const marcasMq = [...new Set(publicas().map(m => m.marca))];
    const rec = recentes.map(byId).filter(m => m && m.status !== 'preparando' && m.status !== 'vendido').slice(0, 8);
    const d = agoraLoja().dia.getDay();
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
          <div class="stat"><b><span data-count="${publicas().length}">${publicas().length}</span></b><span>${montagem() ? 'Carros na vitrine' : 'Carros no pátio'}</span></div>
          <div class="stat"><b><span data-count="${L.financiamento.maxParcelas}">${L.financiamento.maxParcelas}</span><em>x</em></b><span>No financiamento</span></div>
          <div class="stat"><b><span data-count="${L.cartao.maxParcelas}">${L.cartao.maxParcelas}</span><em>x</em></b><span>No cartão</span></div>
          <div class="stat"><b><span data-count="${(L.seguidores / 1000).toFixed(1)}" data-dec="1">${mil(L.seguidores)}</span><em> mil</em></b><span>Seguidores</span></div>
        </div>
        ${heroCard(hero)}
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

    <section class="band wrap" id="estoque" style="padding-top:clamp(44px,6vw,72px)"><div class="shead"><div><span class="kick rv">${montagem() ? 'Vitrine em montagem' : 'No pátio agora'}</span><h2 class="split" style="margin-top:14px">Escolha o <span class="gd">seu carro</span></h2><p class="rv">Filtre por tipo, salve os favoritos no coração e compare antes de vir à loja.</p></div></div>
      <div id="estoque-box">${estoqueHTML()}</div></section>

    <section class="hl wrap" aria-label="Atalhos">
      <div class="hl-row">
        ${[['Financiar', 'card', '#/sec/financiar'], ['Troca', 'swap', '#/sec/troca'], ['Clientes', 'users', '#/sec/clientes'], ['Dúvidas', 'chat', '#/sec/duvidas'], ['Visitar', 'pin', '#/sec/loja']]
          .map(([t, i, h]) => `<a href="${h}"><span class="ring"><span>${I[i]}</span></span>${t}</a>`).join('')}
      </div>
    </section>

    <div class="mq" aria-hidden="true"><div class="mq-track">${[0, 1].map(() => `<span>${['Venda', 'Compra', 'Troca', `Financie em até ${L.financiamento.maxParcelas}x`, `Cartão em até ${L.cartao.maxParcelas}x`, 'Realize seu sonho'].map(t => `${t}<i></i>`).join('')}</span>`).join('')}</div></div>
    <div class="mq alt" aria-hidden="true"><div class="mq-track">${[0, 1].map(() => `<span>${marcasMq.concat(marcasMq).map(t => `${esc(t)}<i></i>`).join('')}</span>`).join('')}</div></div>

    <section class="band wrap" id="achar" style="padding-top:0"><div class="shead" style="margin-bottom:22px"><div><span class="kick rv">Ainda em dúvida?</span><h2 class="rv" style="margin-top:14px">Ache o carro <span class="gd">do seu jeito</span></h2></div>
      <div class="seg achar-seg rv" role="tablist" aria-label="Jeito de procurar"><span class="pill"></span>${ACHAR.map(([k, t]) => `<button role="tab" id="ab-${k}" aria-controls="achar-box" aria-selected="${achar === k}" class="${achar === k ? 'on' : ''}" data-a="achar" data-v="${k}">${t}</button>`).join('')}</div></div>
      <div id="achar-box" role="tabpanel">${acharHTML()}</div></section>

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

    <section class="band wrap" style="padding-top:0"><div class="shead"><div><span class="kick rv">Simples assim</span><h2 class="rv" style="margin-top:14px">Do sonho <span class="gd">à garagem</span></h2></div></div>
      <div class="steps rv" id="steps">
        ${[['Escolha', 'Navegue pelo estoque, salve os favoritos e compare lado a lado.'], ['Simule', 'Veja a parcela no financiamento ou no cartão e use seu carro como entrada.'], ['Chame', 'Fale com um vendedor no WhatsApp e agende sua visita ou test-drive.'], ['Acelere', 'Documentação acertada e a chave na sua mão.']]
          .map(([t, p], i) => `<div class="step"><span class="n">0${i + 1}</span><div class="bar"></div><b>${t}</b><p>${p}</p></div>`).join('')}
      </div></section>

    <section class="band wrap" id="clientes" style="padding-top:0"><div class="ig">
      <a class="ig-card rv" href="${L.instagram}" target="_blank" rel="noopener">
        <div class="bgs">${fotos.map(f => `<img src="${thumb(f)}" alt="" loading="lazy">`).join('')}</div>
        <div><span class="kick">Clientes e feedbacks</span><h3>Quem compra,<br>vira família</h3><p>Entregas, eventos e o feedback de quem já realizou o sonho com a gente. Tudo no nosso Instagram.</p><span class="btn pri">${I.ig}Ver no Instagram</span></div>
      </a>
      <div class="ig-side">
        <div class="big-num rv"><b>${mil(L.seguidores)} mil</b><span>Seguidores acompanhando<br>${esc(L.instagramUser)}</span>${I.ig}</div>
        <div class="box rv" style="display:flex;flex-direction:column;gap:14px;justify-content:center"><span class="kick">Antes de fechar</span><h3 style="font:400 34px/1 var(--disp);text-transform:uppercase">Peça o histórico<br>do carro</h3><p class="mute">Pergunte no WhatsApp sobre revisões, documentos e garantia de qualquer anúncio.</p></div>
      </div>
    </div></section>

    <section class="band wrap" id="duvidas" style="padding-top:0"><div class="faq">
      <div><span class="kick rv">Dúvidas</span><h2 class="rv" style="margin-top:14px">Pergunta <span class="gd">que a gente responde</span></h2><p class="mute rv" style="margin:18px 0 26px">Não achou sua dúvida? Chama no WhatsApp que a gente explica.</p><a class="btn wa rv" href="${wa('Olá! Tenho uma dúvida antes de comprar.')}" target="_blank" rel="noopener">${I.wa}Perguntar</a></div>
      <div class="acc stg">${window.FAQ.map(([q, a], i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(q)}<i></i></summary><p class="ans">${esc(a)}</p></details>`).join('')}</div>
    </div></section>

    <section class="band wrap" id="loja" style="padding-top:0"><div class="visit">
      <div class="box rv"><span class="kick">Venha conhecer</span><h2 style="font-size:clamp(38px,5vw,60px)">Horário <span class="gold">da loja</span></h2>
        ${L.horarioConfirmado ? `<span class="open-now ${abertoAgora() ? '' : 'closed'}"><i></i>${abertoAgora() ? 'Aberto agora' : 'Fechado agora'}</span>` : '<span class="open-now conf"><i></i>Confirme o horário no WhatsApp antes de vir</span>'}
        <ul class="hours">${L.horario.map(([dd, h], i) => `<li class="${i === diaIdx ? 'today' : ''}"><span>${esc(dd)}</span><b>${esc(h)}</b></li>`).join('')}</ul>
        <div class="hero-ctas" style="margin-top:24px"><a class="btn pri" href="${wa('Olá! Quero agendar uma visita na loja.')}" target="_blank" rel="noopener">${I.cal}Agendar visita</a></div></div>
      <div class="map rv"><iframe title="Mapa da GIH Autos" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(L.mapsQuery)}&output=embed"></iframe>
        <div class="pin"><div><b>${esc(L.nome)}</b><span>${esc(L.endereco)}</span></div><a class="btn sm pri" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(L.mapsQuery)}" target="_blank" rel="noopener">${I.pin}Como chegar</a></div></div>
    </div></section>

    ${rec.length ? `<section class="band wrap" style="padding-top:0"><div class="shead"><div><span class="kick rv">Fica salvo só neste aparelho</span><h2 class="rv" style="margin-top:14px">Vistos <span class="gd">recentemente</span></h2></div></div><div class="rail stg">${rec.map(cardHTML).join('')}</div></section>` : ''}
    </main>` + footer();
  }

  /* ---------------- PÁGINA DO CARRO ---------------- */
  let galIdx = 0, viewer = null;
  function motoPage(id) {
    const m0 = byId(id), m = m0 && m0.status !== 'preparando' ? m0 : null;
    const parecidos = publicas().filter(x => x.id !== id && (x.estilo === m?.estilo || Math.abs(x.preco - (m?.preco || 0)) < 15000)).slice(0, 4);
    const mais = !parecidos.length ? '' : `<section class="sec band" style="padding-top:0"><div class="shead"><div><span class="kick">Você também pode curtir</span><h2 style="margin-top:14px">Parecidos <span class="gold">no pátio</span></h2></div><a class="link" href="#/sec/estoque">Estoque completo ${I.arrow}</a></div><div class="grid stg">${parecidos.map(cardHTML).join('')}</div></section>`;
    if (!m) return header() + `<main class="wrap"><div class="notice"><span class="kick">Ops</span><h2>Esse carro não está mais aqui</h2><p class="mute">O anúncio pode ter sido retirado. Veja os que estão no pátio agora.</p></div>${mais}</main>` + footer();

    recentes = [id].concat(recentes.filter(x => x !== id)).slice(0, 10); store.set('recentes', recentes);
    galIdx = 0;
    const vendido = m.status === 'vendido';
    const on = favs.includes(m.id);
    const tem360 = m.frames360 && m.frames360.length > 1;
    const spec = [['Marca', m.marca], ['Modelo', m.modelo], ['Versão', m.versao], ['Ano', m.ano], ['Quilometragem', num(m.km) + ' km'], ['Motor', m.motor], ['Câmbio', m.cambio], ['Combustível', m.combustivel], ['Categoria', estiloNome(m)], ['Cor', m.cor], ['Portas', m.portas], ['Final da placa', m.placa]].filter(([, v]) => v);
    const titulo = nomeCompleto(m);
    const extra = [['Motor', m.motor], ['Câmbio', m.cambio], ['Combustível', m.combustivel]].find(([, v]) => v);
    const dias = diasVisita(), pen = aConfirmar(m);
    const avisoEx = !pen.length || vendido ? '' : `<p class="aviso-ex">${exemplo(m) ? '<b>Anúncio de exemplo.</b> Preço, ano, km e ficha ainda não foram confirmados pela loja.' : `<b>Preço divulgado pela loja.</b> ${pen.includes('ano') ? 'Ano, km e ficha' : 'Km e ficha'} ainda vão ser confirmados.`}</p>`;

    return header() + `<main class="wrap">
      <nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a><i></i><a href="#/sec/estoque">Estoque</a><i></i>${estiloNome(m) ? `<button data-a="goestilo" data-v="${m.estilo}">${estiloNome(m)}</button><i></i>` : ''}<span style="color:var(--txt)">${esc(nome(m))}</span></nav>
      ${vendido ? `<div class="box" style="margin-bottom:20px;border-color:var(--bad)"><span class="kick" style="color:var(--bad)">Vendido</span><p style="margin-top:8px">Esse já foi para a garagem de um novo dono. Veja os parecidos logo abaixo ou peça para a gente encontrar um igual.</p></div>` : ''}
      <div class="pdp">
        <div class="gal">
          <div class="gal-main ${m.fotos.length > 1 ? 'arrasta' : ''}" id="galmain">${galSlides(m)}</div>
          ${m.fotos.length > 1 ? `<div class="gal-dots" id="galdots" aria-hidden="true">${m.fotos.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}
          ${m.fotos.length > 1 ? `<div class="gal-nav"><button data-a="gal" data-d="-1" aria-label="Foto anterior">${I.left}</button><button data-a="gal" data-d="1" aria-label="Próxima foto">${I.right}</button></div>` : ''}
          ${m.fotos.length > 1 || tem360 ? `<div class="thumbs" id="thumbs">${m.fotos.map((f, i) => `<button data-a="galto" data-i="${i}" class="${i === 0 ? 'on' : ''}" aria-label="Foto ${i + 1}"><img src="${thumb(f)}" alt=""></button>`).join('')}</div>` : ''}
          ${m.fotos.length < 3 && !vendido ? `<a class="link mais-ft" data-track="wa" target="_blank" rel="noopener" href="${wa(`Olá! Pode me mandar mais fotos e um vídeo do ${titulo}?`)}">${I.wa}${m.fotos.length ? 'Pedir mais fotos e vídeo' : 'Pedir fotos e vídeo'}</a>` : ''}
        </div>
        <aside class="side">
          <div><span class="kick">${m.status === 'reservado' ? 'Reservado' : vendido ? 'Vendido' : 'Disponível'}${estiloNome(m) ? ' · ' + estiloNome(m) : ''}</span>
          <h1>${esc(m.marca)}<br><span class="gold">${esc(m.modelo)}</span></h1>${m.versao ? `<p class="vs">${esc(m.versao)}</p>` : ''}</div>
          <div class="quick ${extra ? '' : 'dois'}"><div><small>Ano</small><b>${m.ano}</b></div><div><small>Km</small><b>${num(m.km)}</b></div>${extra ? `<div><small>${extra[0]}</small><b>${esc(extra[1])}</b></div>` : ''}</div>
          ${avisoEx}
          <div class="price-box"><small>Preço à vista</small><b>${brl(m.preco)}</b>
            ${vendido ? '' : `<div class="alt"><span>${L.financiamento.maxParcelas}x de <em>${brl(parcelaFin(m))}</em> com ${L.financiamento.entrada}% de entrada (${brl(entrada(m))})*</span><span>ou ${L.cartao.maxParcelas}x de <em>${brl(parcelaCartao(m))}</em> no cartão*</span></div>`}</div>
          <div class="acts">
            ${vendido ? `<a class="btn wa block" target="_blank" rel="noopener" href="${wa(`Olá! Vi que o ${titulo} foi vendido. Vocês conseguem um parecido para mim?`)}">${I.wa}Quero um parecido</a>`
              : `<a class="btn wa block" data-track="wa" target="_blank" rel="noopener" href="${wa(`Olá! Tenho interesse no ${titulo} de ${brl(m.preco)} que vi no site. Ainda está disponível?`)}">${I.wa}Tenho interesse</a>`}
            <div class="row"><a class="btn" href="#fsim" data-a="tosim">Simular parcela</a><button class="ico-btn fav ${on ? 'on' : ''}" style="position:static" data-a="fav" data-id="${m.id}" aria-pressed="${on}" aria-label="Favoritar">${I.heart}</button><button class="ico-btn" data-a="share" aria-label="Compartilhar">${I.share}</button></div>
          </div>
          ${vendido ? '' : `<div class="box" id="agenda" style="padding:20px"><span class="kick">Agende visita ou test-drive</span>
            <div id="agform"><div class="sched" id="sdias">${dias.map((d, i) => `<button data-a="sdia" data-v="${window.GIH.isoLocal(d)}" class="${i === 0 ? 'on' : ''}"><small>${d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</small>${d.getDate()}/${d.getMonth() + 1}</button>`).join('')}</div>
            <div class="sched" id="sper">${perHTML(dias[0])}</div>
            <a class="btn pri block" id="agwa" data-a="agendou" data-track="wa" target="_blank" rel="noopener">${I.cal}Agendar pelo WhatsApp</a></div><div id="agok" role="status"></div></div>`}
        </aside>
      </div>

      ${tem360 ? `<section class="sec"><div class="shead" style="margin-bottom:20px"><div><span class="kick">Gire o carro</span><h2 style="margin-top:14px">Visão <span class="gold">360°</span></h2></div></div>
        <div class="v360" id="v360"><span class="hint">${I.swipe}Arraste para girar</span></div></section>` : ''}

      ${m.opcionais.length ? `<section class="sec"><h2>Opcionais e <span class="gold">acessórios</span></h2><div class="opc stg">${m.opcionais.map(o => `<span>${esc(o)}</span>`).join('')}</div></section>` : ''}
      <section class="sec"><h2>Ficha <span class="gold">técnica</span></h2><dl class="spec">${spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v) || '—'}</dd></div>`).join('')}</dl></section>
      ${m.descricao ? `<section class="sec" style="max-width:820px"><h2>Sobre <span class="gold">este carro</span></h2><p style="font-size:18px;color:#d3dae3;white-space:pre-line">${esc(m.descricao)}</p></section>` : ''}
      ${vendido ? '' : `<section class="sec box" id="fsim"><span class="kick">Financiamento e cartão</span><h2>Quanto fica <span class="gold">a parcela?</span></h2>${simHTML(m)}</section>`}
      ${mais}
    </main>
    ${vendido ? '' : `<div class="buybar" id="buybar" aria-hidden="true"><div class="bb-p"><small>${esc(m.modelo)} ${m.ano}</small><b>${brl(m.preco)}</b></div><a class="btn sm ghost" href="#agenda" data-a="toagenda">${I.cal}Test-drive</a><a class="btn sm wa" data-track="wa" target="_blank" rel="noopener" href="${wa(`Olá! Tenho interesse no ${titulo} de ${brl(m.preco)} que vi no site. Ainda está disponível?`)}">${I.wa}Tenho interesse</a></div>`}` + footer();
  }
  /* cada foto tem duas camadas: a miniatura (já baixada na lista, aparece na hora) e a grande por cima */
  function galSlides(m) {
    if (!m.fotos.length) return fotoHTML(m, true);
    return m.fotos.map((f, i) => {
      const p = thumb(f), g = img(f), alt = `${esc(nome(m))}, foto ${i + 1} de ${m.fotos.length}`, src = i ? 'data-src' : 'src';
      return `<div class="gs" ${i ? 'style="visibility:hidden"' : ''}>${p === g ? '' : `<img class="base" ${src}="${p}" alt="" draggable="false">`}<img class="${p === g ? 'base' : 'alta'}" ${src}="${g}" alt="${alt}" draggable="false"></div>`;
    }).join('');
  }
  /* só os períodos em que a loja abre naquele dia: no sábado, só de manhã */
  const perHTML = (d, v) => { const l = periodos(d), on = l.some(x => x[0] === v) ? v : l[0][0]; return l.map(([k, t]) => `<button data-a="sper" data-v="${k}" class="${k === on ? 'on' : ''}">${t}</button>`).join(''); };
  function agendaUpdate(m) {
    const a = $('#agwa'); if (!a) return;
    const d = $('#sdias .on'), dt = new Date(d.dataset.v + 'T12:00:00');
    $('#sper').innerHTML = perHTML(dt, $('#sper .on')?.dataset.v);
    const p = $('#sper .on');
    const quando = `${dt.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}, de ${p.dataset.v}`;
    a.dataset.quando = quando;
    a.href = wa(`Olá! Quero agendar uma visita para ver o ${m.marca} ${m.modelo} ${m.ano} no dia ${quando}.`);
  }
  /* depois de tocar em agendar, o quadro vira um "check". No celular o WhatsApp cobre
     o site na hora, então a animação toca de novo quando a pessoa volta */
  let agVolta = 0;
  function agendaOk() {
    const a = $('#agwa'), ok = $('#agok'); if (!a || !ok) return;
    const q = a.dataset.quando;
    ok.innerHTML = `${CHECK}<b>Pedido pronto!</b><p><strong>${esc(q.charAt(0).toUpperCase() + q.slice(1))}.</strong> Envie a mensagem no WhatsApp e a loja confirma por lá.</p><div><a class="btn sm ghost" href="${a.href}" target="_blank" rel="noopener">${I.wa}Abrir o WhatsApp</a><button class="link" data-a="reagenda">Escolher outro dia</button></div>`;
    $('#agenda').classList.add('feito'); agVolta = performance.now();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (performance.now() - agVolta > 4000) agVolta = 0; return; }
    const c = agVolta && $('#agenda.feito .chk'); agVolta = 0;
    if (c) c.replaceWith(c.cloneNode(true));
  });

  /* ---------------- favoritos ---------------- */
  function favRender() {
    const b = $('#favbody'); if (!b) return;
    const lst = favs.map(byId).filter(m => m && m.status !== 'preparando');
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
    $$(`.fav[data-id="${id}"]`).forEach(b => { b.classList.toggle('on', !had); b.setAttribute('aria-pressed', String(!had)); b.classList.remove('bate', 'solta'); void b.offsetWidth; b.classList.add(had ? 'solta' : 'bate'); });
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
    /* lê o número a cada quadro: o estoque pode mudar no meio da contagem */
    const dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = RM ? 1 : 1600;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = (parseFloat(el.dataset.count) * e).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(step); };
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
      $$('.w>span', h).forEach((s, i) => (s.style.transitionDelay = i * 0.05 + 's'));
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
      const wf = $('.wa-float'); if (wf) wf.classList.toggle('fora', app.dataset.view === 'home' && y < innerHeight * 0.5);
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
    const [p, a] = rota().split('/');
    if (viewer) { viewer.destroy(); viewer = null; }
    document.body.classList.remove('lock');
    if (p === 'carro' && a) {
      app.innerHTML = motoPage(decodeURIComponent(a));
      const m0 = byId(decodeURIComponent(a)), m = m0 && m0.status !== 'preparando' ? m0 : null;
      document.title = m ? `${m.marca} ${m.modelo} ${m.ano} | GIH Autos` : 'Carro não encontrado | GIH Autos';
      scrollTo({ top: 0, behavior: 'instant' });
      if (m && m.frames360 && m.frames360.length > 1) viewer = window.Viewer360.mount($('#v360'), m.frames360.map(img));
      if (m) { agendaUpdate(m); galMonta(m); bindBuybar(); if (window.GIH) window.GIH.track(m.id, 'v'); }
      enter();
    } else {
      const jaHome = app.dataset.view === 'home';
      if (!jaHome) {
        app.innerHTML = home(); enter();
        /* voltando de um carro: nada de reanimar a página, ela já foi vista */
        if (voltaY !== null) $$('.rv,.stg,.split', app).forEach(el => el.classList.add('in'));
      }
      document.title = 'GIH Autos | Loja de Carros';
      if (!jaHome && voltaY !== null) scrollTo({ top: voltaY, behavior: 'instant' });
      else if (p === 'sec' && a) {
        requestAnimationFrame(() => { const el = document.getElementById(a); if (el) el.scrollIntoView({ behavior: jaHome && !RM ? 'smooth' : 'auto', block: 'start' }); });
      } else if (!jaHome) scrollTo(0, 0);
      if (jaHome) { onScroll(); return; }
    }
    app.dataset.view = p === 'carro' ? 'moto' : 'home';
    after();
    if (window.MEDICAO) window.MEDICAO.pagina();
  }
  function enter() {
    if (RM || semEntrada) { app.classList.remove('enter'); return; }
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
  function markImgs(root) { $$('.card .ph img, .gal-main img, .mini .ph img', root).forEach(i => { if (i.complete && i.naturalWidth && !window.BANCO.pendente(i)) { i.classList.add('ok'); encaixa(i); } }); }
  document.addEventListener('load', e => { if (e.target.tagName === 'IMG' && !window.BANCO.pendente(e.target)) { e.target.classList.add('ok'); encaixa(e.target); } }, true);
  document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.classList.add('ok', 'err'); }, true);
  function after() {
    if (app.dataset.view !== 'moto') { document.body.classList.remove('has-bb'); if (bbio) { bbio.disconnect(); bbio = null; } }
    splitWords(app); observe(app); bindTilt(app); bindMagnet(); favRender(); onScroll(); markImgs(app);
    if ($('#sim')) simUpdate();
    if ($('.achar-seg')) pilula($('.achar-seg'));
    if ($('#loader').classList.contains('out')) document.body.classList.add('ready');
  }

  /* ---------------- a página do carro nasce da foto tocada ----------------
     Usa a View Transitions API. Onde ela não existe, ou para quem pede menos
     movimento, a página só abre como antes. */
  let clique = null, homeY = null, voltaY = null, semEntrada = false, gesto = false, vtN = 0, vtAlvo = null;
  document.addEventListener('click', e => {
    const c = e.target.closest('.card .cover');
    clique = { t: performance.now(), foto: c ? $('.ph', c.parentNode) : null };
  }, true);
  /* no gesto de voltar do celular o próprio navegador já anima */
  addEventListener('popstate', e => { gesto = !!e.hasUAVisualTransition; });
  const naTela = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 80 && r.top < innerHeight - 40; };
  async function fotoPronta(el) {
    const i = $('img', el); if (!i) return;
    i.loading = 'eager';
    if (!i.complete) await Promise.race([i.decode().catch(() => {}), new Promise(r => setTimeout(r, 200))]);
    if (window.BANCO.pendente(i)) return;
    if (i.naturalWidth) { i.classList.add('ok'); encaixa(i); }
  }
  function navegar(ev) {
    if (!booted) return;
    const vez = ++vtN, praCarro = /^#\/carro\/./.test(location.hash), view = app.dataset.view;
    const cl = clique && performance.now() - clique.t < 500 ? clique : null; clique = null;
    const doCelular = gesto; gesto = false;
    if (view === 'home' && praCarro) homeY = scrollY;
    const voltou = !cl && view === 'moto' && !praCarro && homeY !== null;
    voltaY = voltou ? homeY : null;
    const de = praCarro ? cl && cl.foto : voltou ? $('#galmain') : null;
    const anima = document.startViewTransition && !RM && !doCelular && !document.hidden && (praCarro ? de : voltou);
    if (vtAlvo && vtAlvo !== de) vtAlvo.style.viewTransitionName = '';
    if (!anima) { route(); voltaY = null; return; }
    const velho = (/#\/carro\/(.+)$/.exec(ev.oldURL) || [])[1];
    if (naTela(de)) de.style.viewTransitionName = 'foto'; else if (de) de.style.viewTransitionName = '';
    let para = null;
    const vt = document.startViewTransition(async () => {
      if (vez !== vtN) return; /* já tocou em outra coisa: a próxima desenha */
      if (de) de.style.viewTransitionName = '';
      semEntrada = true; route(); semEntrada = false; voltaY = null;
      para = praCarro ? $('#galmain') : $$('.card .cover', app).filter(a => a.getAttribute('href') === '#/carro/' + velho).map(a => $('.ph', a.parentNode)).find(naTela);
      if (!para) return;
      para.classList.add('ja'); para.style.viewTransitionName = 'foto'; vtAlvo = para;
      await fotoPronta(para);
    });
    vt.ready.catch(() => {}); vt.updateCallbackDone.catch(() => {});
    vt.finished.catch(() => {}).then(() => { if (para) para.classList.remove('ja'); if (vez === vtN && para) { para.style.viewTransitionName = ''; vtAlvo = null; } });
  }
  addEventListener('hashchange', navegar);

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
      case 'estilo': F.estilo = v; F.limite = PASSO(); refreshEstoque(); break;
      case 'goestilo': Object.assign(F, { estilo: v, faixa: '', perfil: '', limite: PASSO() }); irEstoque(); break;
      case 'achar': {
        if (achar === v) break; achar = v;
        const seg = t.parentNode; $$('button', seg).forEach(b => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }); pilula(seg);
        const bx = $('#achar-box'); bx.classList.remove('troca'); void bx.offsetWidth; bx.innerHTML = acharHTML(); bx.classList.add('troca'); break;
      }
      case 'gofaixa': Object.assign(F, { faixa: v, estilo: '', perfil: '', limite: PASSO() }); irEstoque(); break;
      case 'goperfil': Object.assign(F, { perfil: v, estilo: '', faixa: '', limite: PASSO() }); irEstoque(); break;
      case 'rmf': F[t.dataset.k] = ''; syncBusca(); refreshEstoque(); break;
      case 'limpar': Object.assign(F, { q: '', marca: '', estilo: '', faixa: '', ano: '', perfil: '', limite: PASSO() }); syncBusca(); refreshEstoque(); break;
      case 'mais': F.limite += PASSO(); refreshEstoque(); break;
      case 'rail': { /* setas do trilho */ const r = t.closest('section').querySelector('.rail'); r.scrollBy({ left: +t.dataset.d * r.clientWidth * 0.8, behavior: 'smooth' }); break; }
      case 'simmodo': SIM.modo = v; simUpdate(); break;
      case 'simn': SIM.n = +v; simUpdate(); break;
      case 'gal': galGo(+t.dataset.d, true); break;
      case 'galto': galGo(+t.dataset.i, false); break;
      case 'toagenda': e.preventDefault(); { const ag = $('#agenda'); if (ag) { ag.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); ag.classList.remove('flash'); void ag.offsetWidth; ag.classList.add('flash'); } } break;
      case 'sdia': case 'sper': $$(`[data-a="${a}"]`).forEach(b => b.classList.toggle('on', b === t)); { const v = t.dataset.v; agendaUpdate(byId(idAtual())); if (a === 'sper') $(`#sper [data-v="${v}"]`)?.focus({ preventScroll: true }); } break;
      case 'agendou': setTimeout(agendaOk, 80); break;
      case 'reagenda': agVolta = 0; $('#agenda').classList.remove('feito'); $('#agok').innerHTML = ''; break;
      case 'tosim': e.preventDefault(); $('#fsim').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); break;
      case 'share': {
        const url = idAtual() ? linkDe(idAtual()) : location.href, title = document.title;
        if (navigator.share) navigator.share({ title, url }).catch(() => {});
        else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('Link copiado!'), () => toast('Copie o link na barra do navegador'));
        break;
      }
    }
  });
  /* ---------------- galeria que acompanha o dedo ----------------
     pos = foto na tela, com fração no meio do caminho (dá a volta sem fim).
     Uma mola leva pos até alvo. Pôr o dedo segura a foto onde ela estiver;
     tocar de novo na seta só muda o alvo: nada trava nem espera a animação. */
  let G = null;
  const mod = (a, n) => ((a % n) + n) % n;
  function galMonta(m) {
    if (G) cancelAnimationFrame(G.raf);
    G = null;
    const box = $('#galmain'), n = m.fotos.length; if (!box || n < 2) return;
    const g = G = { box, n, fotos: $$('.gs', box), pos: 0, alvo: 0, v: 0, raf: 0, d: null };
    box.addEventListener('dragstart', e => e.preventDefault());
    box.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button) return;
      cancelAnimationFrame(g.raf); g.raf = 0; g.v = 0;
      g.d = { id: e.pointerId, x: e.clientX, y: e.clientY, p0: g.pos, on: false, h: [] };
      try { box.setPointerCapture(e.pointerId); } catch (er) { /* ponteiro já saiu */ }
    });
    box.addEventListener('pointermove', e => {
      const d = g.d; if (!d || e.pointerId !== d.id) return;
      if (!d.on) {
        if (Math.abs(e.clientX - d.x) < 6 || Math.abs(e.clientX - d.x) < Math.abs(e.clientY - d.y)) return;
        d.on = true; d.x = e.clientX; box.classList.add('pega');
      }
      g.pos = d.p0 - (e.clientX - d.x) / box.clientWidth;
      d.h.push([e.timeStamp, g.pos]); while (d.h.length > 2 && e.timeStamp - d.h[0][0] > 90) d.h.shift();
      galPinta(); galMarca(Math.round(g.pos));
    });
    const solta = e => {
      const d = g.d; if (!d || e.pointerId !== d.id) return;
      g.d = null; box.classList.remove('pega');
      if (d.on) {
        const a = d.h[0], b = d.h[d.h.length - 1], dt = a && b ? (b[0] - a[0]) / 1000 : 0;
        const v = dt > 0.004 && e.timeStamp - b[0] < 80 ? Math.max(-6, Math.min(6, (b[1] - a[1]) / dt)) : 0;
        const casa = Math.round(d.p0); let vai = Math.round(g.pos + v * 0.18);
        if (vai === casa && Math.abs(v) > 0.5) vai = v > 0 ? Math.floor(g.pos) + 1 : Math.ceil(g.pos) - 1;
        g.alvo = Math.max(casa - 1, Math.min(casa + 1, vai)); g.v = v;
      }
      galAnda();
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => box.addEventListener(t, solta));
    galPinta();
  }
  function galPinta() {
    const g = G; g.fotos.forEach((s, i) => {
      let d = mod(i - g.pos, g.n); if (d > g.n / 2) d -= g.n;
      const perto = Math.abs(d) < 0.999;
      s.style.visibility = perto ? '' : 'hidden';
      if (perto) s.style.transform = d ? `translate3d(calc(${(d * 100).toFixed(3)}% + ${(d * 12).toFixed(2)}px),0,0)` : '';
      /* a vizinha já fica com a miniatura pronta; a grande só vem quando ela aparece */
      if (Math.abs(d) < 1.01) $$('img[data-src]', s).forEach(f => { if (perto || f.className === 'base') { f.src = f.dataset.src; f.removeAttribute('data-src'); } });
    });
  }
  function galMarca(k) {
    const i = mod(k, G.n); if (i === galIdx) return; galIdx = i;
    $$('#galdots i').forEach((d, j) => d.classList.toggle('on', j === i));
    const tb = $('#thumbs'); if (!tb) return;
    $$('button', tb).forEach((b, j) => b.classList.toggle('on', j === i));
    const b = tb.children[i]; if (b && tb.scrollWidth > tb.clientWidth) tb.scrollTo({ left: b.offsetLeft - tb.offsetLeft - (tb.clientWidth - b.offsetWidth) / 2, behavior: RM ? 'auto' : 'smooth' });
  }
  function galAnda() {
    const g = G; galMarca(g.alvo);
    const fim = () => { g.alvo = mod(g.alvo, g.n); g.pos = g.alvo; g.v = 0; g.raf = 0; galPinta(); };
    if (RM) return fim();
    if (g.raf || g.d) return;
    let t0 = 0;
    const passo = t => {
      if (g !== G || !g.box.isConnected) { g.raf = 0; return; }
      const dt = t0 ? Math.min(0.04, (t - t0) / 1000) : 1 / 60; t0 = t;
      for (let i = 0, h = dt / 4; i < 4; i++) { g.v += (-210 * (g.pos - g.alvo) - 28 * g.v) * h; g.pos += g.v * h; }
      if (Math.abs(g.pos - g.alvo) < 0.001 && Math.abs(g.v) < 0.02) return fim();
      galPinta(); g.raf = requestAnimationFrame(passo);
    };
    g.raf = requestAnimationFrame(passo);
  }
  function galGo(n, rel) {
    if (!G) return;
    if (rel) G.alvo = Math.round(G.alvo) + n;
    else { let d = mod(n - G.alvo, G.n); if (d > G.n / 2) d -= G.n; G.alvo += d; }
    galAnda();
  }
  /* cliques no WhatsApp por carro (aparecem no painel) */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-track]'); if (!t) return;
    const id = idAtual();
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
      const f = e.target; Object.assign(F, { q: f.q.value.trim(), marca: f.marca.value, faixa: f.faixa.value, ano: f.ano.value, limite: PASSO() });
      refreshEstoque(true);
    }
    if (e.target.id === 'trocaf') {
      e.preventDefault();
      const f = e.target;
      const msg = `Olá! Quero avaliar meu carro na troca:\n• Carro: ${f.modelo.value}\n• Ano: ${f.ano.value || '—'}\n• Km: ${f.km.value || '—'}\n• Interesse: ${f.interesse.value || 'ainda não sei'}\n• Obs.: ${f.obs.value || '—'}`;
      if (window.MEDICAO) window.MEDICAO.evento('chamar_whatsapp', { origem: 'troca' });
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
  addEventListener('resize', () => { if ($('#sim')) simUpdate(); if ($('.achar-seg')) pilula($('.achar-seg')); });

  /* ---------------- start ---------------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  $('.ld-emblem').innerHTML = EMBLEM;
  let booted = false;
  const boot = lista => { M = lista; booted = true; route(); };
  window.GIH.site().then(boot, () => boot(M));
  /* a loja mudou o estoque: atualiza só o que mudou, sem apagar o que a
     pessoa digitou nem tirar ela do lugar */
  function chegou(lista) {
    const y = scrollY, antes = JSON.stringify(M); if (JSON.stringify(lista) === antes) return;
    if (!booted) { boot(lista); return; }
    if (app.dataset.view === 'moto') {
      const id = idAtual(), a = JSON.stringify(byId(id)); M = lista;
      if (JSON.stringify(byId(id)) === a) { favRender(); return; }
      semEntrada = true; route(); semEntrada = false;
      $$('.rv,.stg,.split', app).forEach(el => el.classList.add('in')); scrollTo({ top: y, behavior: 'instant' });
      return;
    }
    M = lista; refreshEstoque(); favRender();
    const ab = $('#achar-box'); if (ab) ab.innerHTML = acharHTML();
    const n = $('.hero-stats [data-count]'); if (n) { n.dataset.count = publicas().length; n.textContent = publicas().length; }
    const hc = $('.hero-card'), novo = heroCard(destaqueHero()); if (hc) { if (novo) hc.outerHTML = novo.replace('fade-up d4', ''); else hc.remove(); }
    const sm = $('#simmoto'); if (sm && document.activeElement !== sm) { const v = sm.value; const tmp = document.createElement('div'); tmp.innerHTML = simHTML(); const s2 = $('#simmoto', tmp); if (s2) { sm.innerHTML = s2.innerHTML; sm.value = v; if (sm.selectedIndex < 0) sm.selectedIndex = 0; } }
  }
  const recarrega = () => window.GIH.site(true).then(chegou);
  /* outra aba deste aparelho avisa na hora; de outro aparelho, em segundos */
  addEventListener('storage', e => { if (e.key === 'ga_rev') recarrega().catch(() => {}); });
  window.BANCO.config().then(c => { if (c) window.BANCO.acompanhar(recarrega); });
  const hideLoader = () => setTimeout(() => { $('#loader').classList.add('out'); document.body.classList.add('ready'); setTimeout(() => $$('.hero [data-count]').forEach(countUp), 600); if ($('#sim')) simUpdate(); if ($('.achar-seg')) pilula($('.achar-seg')); }, RM ? 0 : 450);
  if (document.readyState === 'complete') hideLoader(); else addEventListener('load', hideLoader);
})();
