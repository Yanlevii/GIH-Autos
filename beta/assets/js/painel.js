/* =========================================================
   GIH AUTOS — painel da loja (demonstração)
   ---------------------------------------------------------
   Cadastra, edita, marca como reservado/vendido e acompanha a
   preparação de cada carro. Nesta versão tudo fica salvo no
   aparelho (assets/js/store.js). Na versão online, o login e
   os dados passam a ficar no servidor.
   Rotas:  #/ entrar · #/inicio · #/carro/novo · #/carro/<id>
   ========================================================= */
(function () {
  'use strict';
  const L = window.LOJA, EST = window.ESTILOS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = n => (+n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const num = n => (+n || 0).toLocaleString('pt-BR');
  const asset = n => 'assets/img/carros/' + String(n).replace(/\.(jpe?g|png)$/i, '.webp');
  const isUrl = f => /^(data:|https?:|blob:)/.test(f);
  const img = f => !f ? '' : typeof f === 'object' ? f.f : isUrl(f) ? f : asset(f);
  const thumb = f => !f ? '' : typeof f === 'object' ? (f.t || f.f) : isUrl(f) ? f : asset(String(f).replace(/\.(jpe?g|png|webp)$/i, '-t.$1'));

  const ST = {
    preparando: { nome: 'Preparando', dica: 'Escondido do site' },
    disponivel: { nome: 'Disponível', dica: 'Aparece no site' },
    reservado: { nome: 'Reservado', dica: 'Aparece com selo' },
    vendido: { nome: 'Vendido', dica: 'Sai do site' },
  };
  const PREP = [
    ['lavagem', 'Lavagem e higienização'],
    ['polimento', 'Polimento e estética'],
    ['mecanica', 'Revisão mecânica'],
    ['documentos', 'Documentação e vistoria'],
    ['fotos', 'Fotos para o anúncio'],
  ];
  const CAMBIOS = ['Manual', 'Automático', 'Automático CVT', 'Automatizado'];
  const COMBS = ['Flex', 'Gasolina', 'Etanol', 'Diesel', 'Híbrido', 'Híbrido plug-in', 'Elétrico'];

  const I = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
    tool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.4-2.4Z"/></svg>',
  };
  const EMBLEM = '<img src="assets/img/icons/logo-192.webp" alt="" width="96" height="96">';

  let M = [];
  const F = { st: 'todos', q: '' };
  let E = null;          // carro em edição
  let dirty = false;
  const logado = () => sessionStorage.getItem('gih_painel') === '1';

  const byId = id => M.find(m => m.id === id);
  const prepFeito = m => PREP.filter(([k]) => m.prep && m.prep[k]).length;
  const salvar = async () => { await window.GIH.salvar(M); };

  let tt;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2200); }

  /* ---------------- topo ---------------- */
  function topo(titulo, voltar) {
    return `<header class="pn-top"><div class="wrap">
      ${voltar ? `<a class="ico-btn" href="#/inicio" data-a="voltar" aria-label="Voltar">${I.left}</a>` : `<a class="pn-brand" href="#/inicio"><span class="em">${EMBLEM}</span><b>GIH<small>Painel da loja</small></b></a>`}
      ${voltar ? `<b class="pn-title">${esc(titulo)}</b>` : ''}
      <div class="pn-top-r"><a class="ico-btn" href="./" target="_blank" rel="noopener" aria-label="Ver o site">${I.ext}</a>${voltar ? '' : `<button class="ico-btn" data-a="sair" aria-label="Sair">${I.out}</button>`}</div>
    </div></header>`;
  }

  /* ---------------- entrar ---------------- */
  function telaEntrar() {
    return `<main class="pn-login">
      <div class="pn-login-card">
        <span class="em">${EMBLEM}</span>
        <span class="kick">Área da loja</span>
        <h1>Painel da<br><span class="gold">GIH Autos</span></h1>
        <p class="mute">Cadastre carros, troque fotos e preços, marque vendidos e acompanhe a preparação, tudo pelo celular.</p>
        <button class="btn pri block" data-a="entrar">Entrar na demonstração</button>
        <p class="fine">Na versão final, cada vendedor entra com o próprio e-mail e senha. Nesta demonstração, o que você muda fica salvo só neste aparelho.</p>
        <a class="link" href="./">${I.left} Voltar para o site</a>
      </div>
    </main>`;
  }

  /* ---------------- início ---------------- */
  function telaInicio() {
    const c = k => M.filter(m => m.status === k).length;
    const met = window.GIH.metricas();
    const temMet = M.some(m => met[m.id] && (met[m.id].v || met[m.id].w));
    const ranking = M.filter(m => m.status !== 'vendido').map(m => {
      const x = met[m.id] || { v: 0, w: 0 };
      return { m, v: x.v, w: x.w };
    }).filter(x => x.v || x.w).sort((a, b) => (b.w * 5 + b.v) - (a.w * 5 + a.v)).slice(0, 3);
    const lista = filtrar();
    const chips = [['todos', 'Todos', M.length], ...Object.entries(ST).map(([k, v]) => [k, v.nome, c(k)])];
    return topo() + `<main class="wrap pn-main">
      <section class="pn-hello"><span class="kick">${saudacao()}</span><h1>Estoque <span class="gold">da loja</span></h1></section>
      <section class="pn-kpis stg">
        ${[['disponivel', 'No site'], ['preparando', 'Preparando'], ['reservado', 'Reservados'], ['vendido', 'Vendidos']].map(([k, t]) => `<button class="pn-kpi ${k}" data-a="fst" data-v="${k}"><b>${c(k)}</b><span>${t}</span></button>`).join('')}
      </section>
      <button class="btn pri block pn-add" data-a="novo">${I.plus}Cadastrar carro</button>

      <section class="pn-box">
        <div class="pn-box-h"><h2>Mais procurados</h2><span class="mute">${temMet ? 'neste aparelho' : 'abra alguns carros no site'}</span></div>
        ${temMet ? `<ol class="pn-rank">${ranking.map(({ m, v, w }) => `<li><span class="ph">${m.fotos.length ? `<img src="${thumb(m.fotos[0])}" alt="">` : ''}</span><span class="nm"><b>${esc(m.marca + ' ' + m.modelo)}</b><small>${brl(m.preco)}</small></span><span class="mt">${I.eye}${num(v)}</span><span class="mt w">${I.wa}${num(w)}</span></li>`).join('')}</ol>
          <p class="fine">Visitas e cliques no WhatsApp de cada carro. Na versão online, os números vêm de todos os clientes que entram no site.</p>`
          : `<p class="mute" style="margin-top:6px">Aqui aparecem os carros mais vistos e os que mais geram conversa no WhatsApp. Na versão online, os números vêm de todos os clientes que entram no site.</p>`}
      </section>

      <section class="pn-box">
        <div class="pn-box-h"><h2>Carros</h2><span class="mute"><b>${lista.length}</b> de ${M.length}</span></div>
        <div class="fld pn-q"><label for="pq">Buscar</label><input id="pq" data-c="q" placeholder="Modelo, marca ou ano" value="${esc(F.q)}" autocomplete="off"></div>
        <div class="filters pn-chips">${chips.map(([k, t, n]) => `<button class="chip ${F.st === k ? 'on' : ''}" data-a="fst" data-v="${k}">${t}<span class="n">${n}</span></button>`).join('')}</div>
        <div class="pn-list stg" id="plist">${lista.length ? lista.map(itemHTML).join('') : `<div class="empty"><h3>Nenhum carro aqui</h3><p class="mute">Troque o filtro ou cadastre um carro.</p></div>`}</div>
      </section>

      <section class="pn-foot">
        <a class="btn block ghost" href="./" target="_blank" rel="noopener">${I.ext}Ver o site da loja</a>
        <button class="link" data-a="restaurar">Restaurar dados de exemplo</button>
      </section>
    </main>`;
  }
  function saudacao() { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
  function filtrar() {
    const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const ordem = { preparando: 0, disponivel: 1, reservado: 2, vendido: 3 };
    let r = M.slice();
    if (F.st !== 'todos') r = r.filter(m => m.status === F.st);
    if (F.q) { const q = norm(F.q).split(/\s+/); r = r.filter(m => { const a = norm([m.marca, m.modelo, m.versao, m.ano, m.cor].join(' ')); return q.every(t => a.includes(t)); }); }
    return r.sort((a, b) => (ordem[a.status] - ordem[b.status]) || (b.destaque - a.destaque) || a.modelo.localeCompare(b.modelo));
  }
  function itemHTML(m) {
    const p = prepFeito(m);
    return `<article class="pn-item st-${m.status}" data-id="${m.id}">
      <a class="ph" href="#/carro/${m.id}" aria-label="Editar ${esc(m.marca + ' ' + m.modelo)}">${m.fotos.length ? `<img src="${thumb(m.fotos[0])}" alt="" loading="lazy">` : `<span class="nof">${I.cam}</span>`}</a>
      <a class="bd" href="#/carro/${m.id}">
        <span class="pill ${m.status}">${ST[m.status] ? ST[m.status].nome : m.status}</span>
        <b>${esc(m.marca)} ${esc(m.modelo)} <small>${m.ano}</small></b>
        <span class="pr">${brl(m.preco)} · ${num(m.km)} km</span>
        ${m.status === 'preparando' || (p > 0 && p < PREP.length) ? `<span class="prep"><i style="--p:${p / PREP.length * 100}%"></i>${p} de ${PREP.length} etapas</span>` : ''}
      </a>
      <div class="acts">
        <button class="ico-btn star ${m.destaque ? 'on' : ''}" data-a="dest" data-id="${m.id}" aria-pressed="${!!m.destaque}" aria-label="${m.destaque ? 'Tirar dos destaques' : 'Pôr nos destaques'}">${I.star}</button>
        <button class="ico-btn" data-a="menu" data-id="${m.id}" aria-label="Mudar situação">${I.edit}</button>
      </div>
      <div class="pn-quick" hidden>${Object.entries(ST).map(([k, v]) => `<button class="${m.status === k ? 'on' : ''}" data-a="setst" data-id="${m.id}" data-v="${k}">${v.nome}</button>`).join('')}<a href="#/carro/${m.id}">Editar tudo</a></div>
    </article>`;
  }

  /* ---------------- editar ---------------- */
  function novoCarro() {
    return { id: '', marca: '', modelo: '', versao: '', ano: new Date().getFullYear() - 3, km: 0, preco: 0, motor: '', cambio: 'Manual', combustivel: 'Flex', estilo: 'hatch', cor: '', portas: 4, placa: '—', fotos: [], destaque: false, status: 'preparando', opcionais: [], descricao: '', frames360: [], prep: {} };
  }
  function telaEditar(id) {
    const novo = id === 'novo';
    if (!E || (novo ? E.id : E.id !== id)) {
      const base = novo ? novoCarro() : byId(id);
      if (!base) return topo('Carro', true) + `<main class="wrap pn-main"><div class="empty"><h3>Carro não encontrado</h3><a class="btn sm" href="#/inicio">Voltar</a></div></main>`;
      E = JSON.parse(JSON.stringify(base)); E.prep = E.prep || {}; dirty = false;
    }
    const f = (k, label, attrs = '', cls = '') => `<div class="fld ${cls}"><label for="e_${k}">${label}</label><input id="e_${k}" data-f="${k}" value="${esc(E[k])}" ${attrs}></div>`;
    const sel = (k, label, opts, cls = '') => `<div class="fld sel ${cls}"><label for="e_${k}">${label}</label><select id="e_${k}" data-f="${k}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(E[k]) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
    const p = prepFeito(E);
    return topo(novo ? 'Cadastrar carro' : `${E.marca} ${E.modelo}`, true) + `<main class="wrap pn-main pn-edit">
      <section class="pn-box">
        <div class="pn-box-h"><h2>Fotos</h2><span class="mute">a primeira é a capa</span></div>
        <div class="pn-fotos" id="efotos">${fotosHTML()}</div>
        <label class="btn block ghost pn-up">${I.cam}Adicionar fotos<input type="file" accept="image/*" multiple data-c="fotos" hidden></label>
        <p class="fine">Pode tirar na hora pela câmera. O painel já diminui e otimiza cada foto para o site abrir rápido.</p>
      </section>

      <section class="pn-box">
        <div class="pn-box-h"><h2>Situação</h2></div>
        <div class="pn-st">${Object.entries(ST).map(([k, v]) => `<button class="${E.status === k ? 'on' : ''} ${k}" data-a="est" data-v="${k}"><b>${v.nome}</b><small>${v.dica}</small></button>`).join('')}</div>
        <label class="pn-sw"><input type="checkbox" data-f="destaque" ${E.destaque ? 'checked' : ''}><span></span>Destaque da semana <small class="mute">aparece primeiro no site</small></label>
      </section>

      <section class="pn-box">
        <div class="pn-box-h"><h2>Dados do carro</h2></div>
        <div class="pn-grid">
          ${f('marca', 'Marca', 'required placeholder="Ex.: Chevrolet" list="lmarcas"')}
          ${f('modelo', 'Modelo', 'required placeholder="Ex.: Onix"')}
          ${f('versao', 'Versão', 'placeholder="Ex.: LT 1.0 Turbo"', 'full')}
          ${f('ano', 'Ano', 'inputmode="numeric" maxlength="4"')}
          ${f('km', 'Km', 'inputmode="numeric"')}
          <div class="fld full pn-price"><label for="e_preco">Preço à vista (R$)</label><input id="e_preco" data-f="preco" inputmode="numeric" value="${E.preco ? num(E.preco) : ''}" placeholder="0"></div>
          ${sel('estilo', 'Categoria', Object.entries(EST).map(([k, v]) => [k, v.nome]))}
          ${sel('cambio', 'Câmbio', CAMBIOS.map(x => [x, x]))}
          ${sel('combustivel', 'Combustível', COMBS.map(x => [x, x]))}
          ${f('motor', 'Motor', 'placeholder="Ex.: 1.0 Turbo"')}
          ${f('cor', 'Cor', 'placeholder="Ex.: Branco"')}
          ${f('placa', 'Final da placa', 'maxlength="3" placeholder="Ex.: 7"')}
        </div>
        <datalist id="lmarcas">${[...new Set(M.map(m => m.marca).concat(['Chevrolet', 'Fiat', 'Volkswagen', 'Hyundai', 'Toyota', 'Honda', 'Renault', 'Jeep', 'Nissan', 'Ford', 'BYD']))].sort().map(x => `<option value="${esc(x)}">`).join('')}</datalist>
      </section>

      <section class="pn-box">
        <div class="pn-box-h"><h2>Anúncio</h2></div>
        <div class="fld"><label for="e_opc">Opcionais <small>(separe por vírgula)</small></label><input id="e_opc" data-f="opcionais" value="${esc(E.opcionais.join(', '))}" placeholder="Ar-condicionado, Câmera de ré, Multimídia"></div>
        <div class="fld" style="margin-top:10px"><label for="e_desc">Sobre este carro</label><textarea id="e_desc" data-f="descricao" rows="4" placeholder="Estado, revisões, pneus, diferenciais…">${esc(E.descricao)}</textarea></div>
      </section>

      <section class="pn-box">
        <div class="pn-box-h"><h2>Preparação</h2><span class="mute" id="eprepn">${p} de ${PREP.length}</span></div>
        <div class="pn-prepbar"><i id="eprepbar" style="--p:${p / PREP.length * 100}%"></i></div>
        <div class="pn-prep">${PREP.map(([k, t]) => `<button class="${E.prep[k] ? 'on' : ''}" data-a="prep" data-v="${k}" aria-pressed="${!!E.prep[k]}"><span class="ck">${I.check}</span>${t}</button>`).join('')}</div>
        <p class="fine" id="eprephint">${prepHint()}</p>
      </section>

      <div class="pn-save"><button class="btn pri block" data-a="salvar">${I.check}${novo ? 'Cadastrar carro' : 'Salvar mudanças'}</button>
      ${novo ? '' : `<div class="pn-save-r"><a class="btn sm ghost" href="./#/carro/${encodeURIComponent(E.id)}" target="_blank" rel="noopener">${I.eye}Ver no site</a><button class="btn sm ghost danger" data-a="excluir">${I.x}Excluir</button></div>`}</div>
    </main>`;
  }
  function prepHint() {
    const p = prepFeito(E);
    if (p === PREP.length && E.status === 'preparando') return 'Tudo pronto. Toque em “Disponível” lá em cima para publicar no site.';
    if (p === PREP.length) return 'Preparação concluída.';
    if (E.status === 'preparando') return 'Enquanto estiver “Preparando”, o carro fica escondido do site.';
    return 'Dá para vender e continuar acompanhando o que falta entregar.';
  }
  function fotosHTML() {
    if (!E.fotos.length) return `<div class="pn-nofoto">${I.cam}<span>Nenhuma foto ainda</span></div>`;
    return E.fotos.map((ft, i) => `<div class="pf-item ${i === 0 ? 'capa' : ''}"><img src="${thumb(ft)}" alt="Foto ${i + 1}">${i === 0 ? '<span class="capa-t">Capa</span>' : `<button class="mk" data-a="capa" data-i="${i}">Tornar capa</button>`}<button class="rm" data-a="rmfoto" data-i="${i}" aria-label="Remover foto ${i + 1}">${I.x}</button></div>`).join('');
  }

  /* fotos: reduz no próprio aparelho (sem servidor) */
  function carregar(file) {
    return new Promise((ok, err) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const gera = max => { const r = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); let d = c.toDataURL('image/webp', 0.8); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', 0.82); return d; };
        const out = { f: gera(1400), t: gera(600) }; URL.revokeObjectURL(url); ok(out);
      };
      im.onerror = () => { URL.revokeObjectURL(url); err(new Error('foto inválida')); };
      im.src = url;
    });
  }

  function slug(t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function lerForm() {
    $$('[data-f]').forEach(el => {
      const k = el.dataset.f;
      if (k === 'destaque') E.destaque = el.checked;
      else if (k === 'opcionais') E.opcionais = el.value.split(',').map(s => s.trim()).filter(Boolean);
      else if (['ano', 'km', 'preco'].includes(k)) E[k] = +String(el.value).replace(/\D/g, '') || 0;
      else E[k] = el.value.trim();
    });
  }
  async function salvarCarro() {
    lerForm();
    const falta = [];
    if (!E.marca) falta.push('marca'); if (!E.modelo) falta.push('modelo'); if (!E.preco) falta.push('preço');
    if (E.ano < 1950 || E.ano > new Date().getFullYear() + 1) falta.push('ano');
    if (falta.length) { toast('Falta preencher: ' + falta.join(', ')); const el = $(`[data-f="${falta[0] === 'preço' ? 'preco' : falta[0]}"]`); if (el) el.focus(); return; }
    if (E.status === 'vendido') E.destaque = false;
    const novo = !E.id;
    if (novo) { let id = slug(`${E.marca} ${E.modelo} ${E.ano}`), n = 2; while (byId(id)) id = slug(`${E.marca} ${E.modelo} ${E.ano}`) + '-' + n++; E.id = id; M.unshift(E); }
    else M[M.findIndex(m => m.id === E.id)] = E;
    try { await salvar(); } catch (e) { toast('Não deu para salvar: espaço cheio no aparelho'); return; }
    const nome = `${E.marca} ${E.modelo}`, st = E.status;
    E = null; dirty = false;
    location.hash = '#/inicio';
    toast(novo ? (st === 'preparando' ? `${nome} cadastrado em preparação` : `${nome} já está no site`) : 'Mudanças salvas');
  }

  /* ---------------- roteador ---------------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, ''), [p, a] = h.split('/');
    if (!logado()) { app.innerHTML = telaEntrar(); document.title = 'Painel da loja | GIH Autos'; return enter(); }
    if (p === 'carro' && a) { app.innerHTML = telaEditar(decodeURIComponent(a)); document.title = 'Editar carro | Painel GIH'; }
    else { E = null; app.innerHTML = telaInicio(); document.title = 'Painel da loja | GIH Autos'; }
    scrollTo(0, 0); enter();
    requestAnimationFrame(() => $$('.stg', app).forEach(el => el.classList.add('in')));
  }
  function enter() { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); }
  let pular = false;
  addEventListener('hashchange', () => {
    if (pular) { pular = false; return; }
    if (dirty && E && !location.hash.startsWith('#/carro/') && !confirm('Sair sem salvar as mudanças deste carro?')) { pular = true; history.back(); return; }
    route();
  });
  /* redesenha o início sem pular para o topo */
  function redesenhar() { const y = scrollY; app.innerHTML = telaInicio(); $$('.stg', app).forEach(el => el.classList.add('in')); scrollTo(0, y); }

  /* ---------------- eventos ---------------- */
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-a]'); if (!t) return;
    const a = t.dataset.a, v = t.dataset.v, id = t.dataset.id;
    switch (a) {
      case 'entrar': sessionStorage.setItem('gih_painel', '1'); location.hash = '#/inicio'; route(); break;
      case 'sair': sessionStorage.removeItem('gih_painel'); location.hash = '#/'; route(); break;
      case 'novo': E = null; location.hash = '#/carro/novo'; break;
      case 'voltar': break;
      case 'fst': { const doKpi = !!t.closest('.pn-kpis'); F.st = F.st === v ? 'todos' : v; redesenhar(); if (doKpi) setTimeout(() => $('#plist')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); break; }
      case 'dest': { const m = byId(id); if (!m) break; if (m.status === 'vendido') { toast('Carro vendido não entra nos destaques'); break; } m.destaque = !m.destaque; await salvar(); t.classList.toggle('on', m.destaque); t.setAttribute('aria-pressed', String(m.destaque)); toast(m.destaque ? 'Agora é destaque no site' : 'Saiu dos destaques'); break; }
      case 'menu': { const q = t.closest('.pn-item').querySelector('.pn-quick'); const open = q.hidden; $$('.pn-quick').forEach(x => { x.hidden = true; }); q.hidden = !open; break; }
      case 'setst': {
        const m = byId(id); if (!m) break; m.status = v; if (v === 'vendido') m.destaque = false;
        await salvar(); redesenhar();
        toast({ disponivel: `${m.modelo} está no site`, reservado: `${m.modelo} marcado como reservado`, vendido: `${m.modelo} vendido! 🎉`, preparando: `${m.modelo} escondido do site` }[v]);
        break;
      }
      case 'est': lerForm(); E.status = v; if (v === 'vendido') E.destaque = false; dirty = true; $$('.pn-st button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); const sw = $('[data-f="destaque"]'); if (sw && v === 'vendido') sw.checked = false; $('#eprephint').textContent = prepHint(); break;
      case 'prep': { E.prep[v] = !E.prep[v]; dirty = true; t.classList.toggle('on', E.prep[v]); t.setAttribute('aria-pressed', String(E.prep[v])); const p = prepFeito(E); $('#eprepn').textContent = `${p} de ${PREP.length}`; $('#eprepbar').style.setProperty('--p', p / PREP.length * 100 + '%'); $('#eprephint').textContent = prepHint(); break; }
      case 'capa': { const i = +t.dataset.i; const [ft] = E.fotos.splice(i, 1); E.fotos.unshift(ft); dirty = true; $('#efotos').innerHTML = fotosHTML(); break; }
      case 'rmfoto': { E.fotos.splice(+t.dataset.i, 1); dirty = true; $('#efotos').innerHTML = fotosHTML(); break; }
      case 'salvar': salvarCarro(); break;
      case 'excluir': {
        if (!confirm(`Excluir o ${E.marca} ${E.modelo} do estoque? Se ele foi vendido, prefira marcar como “Vendido”.`)) break;
        M = M.filter(m => m.id !== E.id); await salvar(); const nome = E.modelo; E = null; dirty = false; location.hash = '#/inicio'; toast(`${nome} excluído`); break;
      }
      case 'restaurar': {
        if (!confirm('Voltar o estoque para os carros de exemplo? O que foi cadastrado neste aparelho será apagado.')) break;
        await window.GIH.restaurar(); M = await window.GIH.estoque(); route(); toast('Dados de exemplo restaurados'); break;
      }
    }
  });
  document.addEventListener('input', e => {
    if (e.target.dataset.c === 'q') { F.q = e.target.value; const l = $('#plist'); if (l) { const r = filtrar(); l.innerHTML = r.length ? r.map(itemHTML).join('') : `<div class="empty"><h3>Nenhum carro aqui</h3><p class="mute">Troque a busca ou cadastre um carro.</p></div>`; l.classList.add('in'); } }
    if (e.target.dataset.f) {
      dirty = true;
      if (e.target.dataset.f === 'preco') { const d = e.target.value.replace(/\D/g, ''); e.target.value = d ? num(+d) : ''; }
    }
  });
  document.addEventListener('change', async e => {
    if (e.target.dataset.c !== 'fotos') return;
    const files = Array.from(e.target.files || []).slice(0, 12);
    if (!files.length) return;
    toast(files.length > 1 ? `Otimizando ${files.length} fotos…` : 'Otimizando foto…');
    for (const file of files) { try { E.fotos.push(await carregar(file)); } catch (err) { toast('Uma foto não abriu'); } }
    dirty = true; $('#efotos').innerHTML = fotosHTML(); e.target.value = '';
    toast(files.length > 1 ? 'Fotos adicionadas' : 'Foto adicionada');
  });
  addEventListener('beforeunload', e => { if (dirty && E) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------------- início ---------------- */
  window.GIH.estoque().then(lista => { M = lista.map(m => Object.assign({ prep: {} }, m)); route(); });
})();
