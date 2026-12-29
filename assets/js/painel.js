/* =========================================================
   GIH AUTOS — painel da loja
   ---------------------------------------------------------
   No computador: menu lateral, estoque em tabela, cadastro com
   prévia ao lado. No celular: cartões e cadastro rápido em 3 passos.
   Com o banco ligado (banco/configuracao.txt): login da loja e tudo
   gravado online (banco-painel.js). Sem banco é a demonstração: sem
   senha e salvo só no aparelho (store.js), sem acesso ao banco.
   Telas:  #/ entrar · #/inicio · #/preparacao · #/procurados
           #/carro/novo · #/carro/<id> · #/rapido/<1|2|3>
   ========================================================= */
(function () {
  'use strict';
  const L = window.LOJA, EST = window.ESTILOS;
  const { esc, brl, num, sem, thumb, nome, cardHTML, encaixa, ehNovo, parcelaFin, exemplo, aConfirmar, I, festa } = window.UI;
  const { isoLocal } = window.GIH;
  const A = window.AJUDA, N = window.NUVEM, B = window.BANCO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const CEL = matchMedia('(max-width: 899px)');
  const EMBLEM = '<img src="assets/img/icons/logo-192.webp" alt="" width="96" height="96">';

  /* ---------------- listas ---------------- */
  const ST = {
    preparando: { nome: 'Preparando', dica: 'Escondido do site' },
    disponivel: { nome: 'Disponível', dica: 'Aparece no site' },
    reservado: { nome: 'Reservado', dica: 'Aparece com selo' },
    vendido: { nome: 'Vendido', dica: 'Sai do site' },
  };
  const PREP = [
    ['lavagem', 'Lavagem e higienização', 'Lavagem'],
    ['polimento', 'Polimento e estética', 'Polimento'],
    ['mecanica', 'Revisão mecânica', 'Revisão'],
    ['documentos', 'Documentação e vistoria', 'Documentos'],
    ['fotos', 'Fotos para o anúncio', 'Fotos'],
  ];
  const CAMBIOS = ['Manual', 'Automático', 'Automático CVT', 'Automatizado'];
  const COMBS = ['Flex', 'Gasolina', 'Etanol', 'Diesel', 'Híbrido', 'Híbrido plug-in', 'Elétrico'];
  const OPC = ['Ar-condicionado', 'Direção elétrica', 'Direção hidráulica', 'Vidros elétricos', 'Travas elétricas', 'Central multimídia', 'Câmera de ré', 'Sensor de estacionamento', 'Rodas de liga leve', 'Bancos em couro', 'Piloto automático', 'Teto solar', 'Chave presencial', 'Airbags', 'Freios ABS', 'Farol de neblina', 'Computador de bordo', 'Carregador por indução'];
  /* modelos mais comuns: sugere o nome e já escolhe a categoria */
  const MODELOS = {
    'Chevrolet': 'Onix:hatch,Onix Plus:sedan,Prisma:sedan,Cruze:sedan,Cobalt:sedan,Celta:hatch,Corsa:hatch,Tracker:suv,Montana:picape,S10:picape',
    'Fiat': 'Argo:hatch,Mobi:hatch,Uno:hatch,Palio:hatch,Cronos:sedan,Siena:sedan,Grand Siena:sedan,Pulse:suv,Fastback:suv,Strada:picape,Toro:picape',
    'Volkswagen': 'Gol:hatch,Polo:hatch,Fox:hatch,Up:hatch,Golf:hatch,Virtus:sedan,Voyage:sedan,Jetta:sedan,Nivus:suv,T-Cross:suv,Taos:suv,Tiguan:suv,Saveiro:picape,Amarok:picape',
    'Hyundai': 'HB20:hatch,HB20S:sedan,Creta:suv,Tucson:suv,ix35:suv',
    'Toyota': 'Corolla:sedan,Yaris:hatch,Etios:hatch,Corolla Cross:suv,SW4:suv,Hilux:picape',
    'Honda': 'Civic:sedan,City:sedan,Fit:hatch,HR-V:suv,WR-V:suv,CR-V:suv',
    'Renault': 'Kwid:hatch,Sandero:hatch,Logan:sedan,Duster:suv,Captur:suv,Kardian:suv,Oroch:picape',
    'Jeep': 'Renegade:suv,Compass:suv,Commander:suv',
    'Nissan': 'March:hatch,Versa:sedan,Sentra:sedan,Kicks:suv,Frontier:picape',
    'Ford': 'Ka:hatch,Fiesta:hatch,Focus:hatch,EcoSport:suv,Territory:suv,Ranger:picape',
    'BYD': 'Dolphin:hatch,Dolphin Mini:hatch,King:sedan,Seal:sedan,Song Plus:suv,Song Pro:suv,Yuan Plus:suv',
    'Peugeot': '208:hatch,2008:suv', 'Citroën': 'C3:hatch,C3 Aircross:suv', 'Mitsubishi': 'L200 Triton:picape,Pajero:suv,ASX:suv',
    'Caoa Chery': 'Tiggo 5x:suv,Tiggo 7:suv,Tiggo 8:suv',
  };
  Object.keys(MODELOS).forEach(k => { MODELOS[k] = MODELOS[k].split(',').map(x => x.split(':')); });
  const marcaLista = mk => MODELOS[Object.keys(MODELOS).find(k => sem(k) === sem(mk))] || [];
  const categoriaDe = (mk, md) => { const alvo = sem(md).trim(); const x = (mk ? marcaLista(mk) : Object.values(MODELOS).flat()).find(q => sem(q[0]) === alvo); return x ? x[1] : ''; };

  const MAX_FOTOS = 20;

  /* ---------------- estado ---------------- */
  let M = [];
  const F = { st: 'todos', q: '' };
  const S = { k: '', d: 1 };          // ordem da tabela ('' = mais recentes)
  let E = null;                       // carro em edição
  let dirty = false;
  let erros = {};
  let autoCat = false;                // a categoria foi escolhida pelo modelo?
  let destacar = '';                  // carro que acabou de ser salvo
  let rotaKey = '', hashAtual = '';
  let pronto = false;                 // com banco: os carros já vieram
  let E0 = null;                      // como o carro estava ao abrir a edição
  const logado = () => { if (N.ligado) return !!N.usuario && pronto; try { return sessionStorage.getItem('gih_painel') === '1'; } catch (e) { return false; } };
  const byId = id => M.find(m => m.id === id);
  const prepFeito = m => PREP.filter(([k]) => m.prep && m.prep[k]).length;

  /* toda mudança lê o estoque salvo, altera e grava, uma de cada vez:
     assim duas abas abertas não apagam o trabalho uma da outra */
  let fila = Promise.resolve(), salvando = 0;
  function mudar(fn) {
    salvando++;
    const demora = N.ligado ? setTimeout(() => toast('Salvando…', { fica: true }), 500) : 0;
    const p = fila.then(async () => {
      if (N.ligado) { const x = await N.mudar(fn, (i, n) => { clearTimeout(demora); toast(`Enviando foto ${i} de ${n}…`, { fica: true }); }); M = x.lista; return x.r; }
      const lista = await window.GIH.estoque(); const r = fn(lista); await window.GIH.salvar(lista); M = lista; return r;
    }).finally(() => { salvando--; clearTimeout(demora); if (N.ligado) $('#toast').classList.remove('on'); });
    fila = p.catch(() => {});
    return p;
  }
  /* aplica na ficha atual só o que foi mexido nesta edição: se outro
     aparelho mudou o preço enquanto isso, o preço dele continua */
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function mescla(atual, antes, novo) {
    const c = Object.assign({}, atual);
    new Set(Object.keys(antes).concat(Object.keys(novo))).forEach(k => {
      if (igual(antes[k], novo[k])) return;
      if (novo[k] === undefined) delete c[k];
      else if (k === 'prep') { c.prep = Object.assign({}, c.prep); Object.keys(novo.prep).forEach(e => { if (novo.prep[e] !== (antes.prep || {})[e]) c.prep[e] = novo.prep[e]; }); }
      else c[k] = novo[k];
    });
    return c;
  }
  const semEspaco = e => e && /quota/i.test(e.name + ' ' + e.message);
  const cod = e => String((e && e.code) || '').replace(/^(auth|firestore)\//, '');
  const ERROS = {
    unavailable: 'Sem conexão com o banco. Confira a internet e tente de novo.', 'network-request-failed': 'Sem internet. Confira a conexão e tente de novo.', 'deadline-exceeded': 'O banco demorou para responder. Tente de novo.',
    'permission-denied': 'Este usuário não pode mudar o estoque. Saia e entre de novo.', unauthenticated: 'Seu acesso venceu. Saia e entre de novo.',
    'resource-exhausted': 'O limite grátis do banco acabou por hoje. Ele volta amanhã.', sumiu: 'Este carro foi excluído em outro aparelho.', foto: 'Uma foto não pôde ser enviada. Tire ela e salve de novo.',
  };
  /* o Firebase nem sempre diz que foi a internet */
  const erroTxt = e => ERROS[cod(e)] || (!navigator.onLine || /fetch|network|load failed/i.test(String(e && e.message)) ? ERROS.unavailable : '');
  function falhou(e) {
    if (N.ligado) toast(erroTxt(e) || 'Não deu para salvar. Tente de novo.', { longo: true });
    else toast(semEspaco(e) ? 'O espaço deste navegador acabou. Tire algumas fotos e salve de novo.' : 'Não deu para salvar. Tente de novo.', { longo: true });
  }

  /* ---------------- aviso no rodapé, com "Desfazer" ---------------- */
  let tt;
  function toast(t, op = {}) {
    const el = $('#toast');
    el.innerHTML = `<span>${esc(t)}</span>${op.acao ? `<button type="button">${esc(op.acao)}</button>` : ''}${op.href ? `<a href="${op.href}" target="_blank" rel="noopener">${esc(op.link || 'Ver no site')}</a>` : ''}`;
    if (op.acao) $('button', el).onclick = () => { el.classList.remove('on'); op.fn(); };
    el.classList.add('on'); clearTimeout(tt);
    if (!op.fica) tt = setTimeout(() => el.classList.remove('on'), op.acao || op.href || op.longo ? 7000 : 2600);
  }

  /* ---------------- janela de pergunta ---------------- */
  function modal({ titulo, texto = '', corpo = '', botoes = [], cls = '' }) {
    $('.pn-modal')?._fecha(null);
    return new Promise(ok => {
      const antes = document.activeElement, el = document.createElement('div');
      el.className = 'pn-modal ' + cls;
      el.innerHTML = `<div class="cx" role="dialog" aria-modal="true" aria-labelledby="mdt"><button class="ico-btn fx-x" data-m="" aria-label="Fechar">${I.x}</button><h2 id="mdt">${titulo}</h2>${texto ? `<p>${texto}</p>` : ''}${corpo}${botoes.length ? `<div class="bt">${botoes.map(b => `<button class="btn ${b.cls || ''}" data-m="${b.v}">${b.ic || ''}${b.t}</button>`).join('')}</div>` : ''}</div>`;
      const fecha = v => { if (el._ok) return; el._ok = 1; el.classList.remove('on'); document.removeEventListener('keydown', tecla, true); setTimeout(() => el.remove(), 10); try { antes && antes.focus({ preventScroll: true }); } catch (e) { /* saiu da tela */ } ok(v || null); };
      el._fecha = fecha;
      const tecla = e => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return fecha(null); }
        if (e.key !== 'Tab') return;
        const fs = $$('button,a[href],input,select', el); const i = fs.indexOf(document.activeElement);
        if (e.shiftKey ? i <= 0 : i === fs.length - 1) { e.preventDefault(); fs[e.shiftKey ? fs.length - 1 : 0].focus(); }
      };
      el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) fecha(b.dataset.m); else if (e.target === el) fecha(null); });
      document.addEventListener('keydown', tecla, true);
      document.body.append(el); void el.offsetWidth; el.classList.add('on');
      ($('.bt .pri', el) || $('.aj-op', el) || $('.bt .btn', el) || $('button', el)).focus({ preventScroll: true });
    });
  }

  /* ---------------- entrar ---------------- */
  const cartaoEntrar = corpo => `<main class="pn-login">
      <div class="pn-login-card">
        <span class="em">${EMBLEM}</span>
        <span class="kick">Área da loja</span>
        ${corpo}
      </div>
    </main>`;
  const voltaSite = `<a class="link" href="./">${I.left} Voltar para o site</a>`;
  const telaEspera = t => cartaoEntrar(`<h1>Painel da<br><span class="gold">GIH Autos</span></h1><p class="mute pn-espera" role="status"><i></i>${t}</p>`);
  /* login da loja: sem opção de criar conta */
  const telaLogin = () => cartaoEntrar(`<h1>Painel da<br><span class="gold">GIH Autos</span></h1>
        <form id="login" class="pn-lf" novalidate>
          <div class="fld"><label for="lg_e">E-mail</label><input id="lg_e" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" enterkeyhint="next"></div>
          <div class="fld"><label for="lg_s">Senha</label><input id="lg_s" type="password" autocomplete="current-password" enterkeyhint="go"></div>
          <p class="er" id="lg_er" role="alert"></p>
          <button class="btn pri block" type="submit">Entrar</button>
        </form>
        <p class="fine">Só para a equipe da loja. Esqueceu a senha? Fale com quem cuida do site.</p>
        ${voltaSite}`);
  const ERRO_LOGIN = {
    'invalid-credential': 'E-mail ou senha incorretos.', 'wrong-password': 'E-mail ou senha incorretos.', 'user-not-found': 'E-mail ou senha incorretos.', 'invalid-login-credentials': 'E-mail ou senha incorretos.',
    'invalid-email': 'Confira o e-mail: parece incompleto.', 'user-disabled': 'Este usuário foi desativado.', 'too-many-requests': 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.',
    'network-request-failed': 'Sem internet. Confira a conexão e tente de novo.', 'operation-not-allowed': 'Falta ativar o login por e-mail e senha no Firebase.', 'configuration-not-found': 'Falta ativar o login por e-mail e senha no Firebase.',
    'api-key-not-valid.-please-pass-a-valid-api-key.': 'A configuração do banco está incompleta ou errada.', 'invalid-api-key': 'A configuração do banco está incompleta ou errada.',
  };
  async function entrar(f) {
    const e = $('#lg_e'), s = $('#lg_s'), er = $('#lg_er'), b = $('button', f); if (b.disabled) return;
    const email = e.value.trim(); er.textContent = '';
    if (!email || !s.value) { er.textContent = !email ? 'Escreva o e-mail.' : 'Escreva a senha.'; (!email ? e : s).focus(); return; }
    b.disabled = true; b.textContent = 'Entrando…';
    try { await N.entrar(email, s.value); }
    catch (x) { b.disabled = false; b.textContent = 'Entrar'; er.textContent = ERRO_LOGIN[cod(x)] || 'Não deu para entrar. Tente de novo.'; s.value = ''; s.focus(); return; }
    abrir(true);
  }
  /* já entrou: busca os carros e abre o painel */
  async function abrir(entrou) {
    pronto = false; app.innerHTML = telaEspera('Buscando os carros…');
    try { M = await N.carregar(); }
    catch (e) {
      if (!N.usuario) return route();
      const m = /permission|unauth/.test(cod(e)) ? await N.motivo() : 'rede';
      app.innerHTML = m === 'regras' ? telaRegras() : m === 'usuario' ? telaSemAcesso() : telaSemRede(e); if (m === 'regras') regras = N.regras().catch(() => ''); return;
    }
    pronto = true; if (!location.hash || location.hash === '#/') history.replaceState(null, '', '#/inicio');
    app.innerHTML = ''; route(); if (entrou && rotaKey === 'estoque' && !N.vazio) setTimeout(A.boasVindas, 500);
  }
  let regras = null;
  /* primeira vez: o Firebase ainda recusa todo mundo */
  const telaRegras = () => cartaoEntrar(`<h1>Falta <span class="gold">um passo</span></h1>
        <p class="mute">O login funcionou. Agora libere este usuário no Firebase:</p>
        <ol class="pn-regras"><li>Copie as regras no botão abaixo.</li><li>No Firebase, abra <b>Firestore Database</b> e a aba <b>Regras</b>.</li><li>Apague tudo, cole e toque em <b>Publicar</b>.</li></ol>
        <button class="btn pri block" data-a="copiaregras">${I.copy}Copiar as regras</button>
        <button class="btn block" data-a="denovo">Já publiquei, abrir o painel</button>
        <p class="fine">Pode levar um minuto para valer.</p><button class="link" data-a="sair">${I.out}Sair</button>`);
  const telaSemAcesso = () => cartaoEntrar(`<h1>Sem <span class="gold">acesso</span></h1>
        <p class="mute">O usuário ${esc(N.usuario.email)} não está liberado para mexer no estoque da loja.</p>
        <p class="fine">Código do usuário, para quem cuida do site:<br><b class="cd">${esc(N.usuario.id)}</b></p>
        <button class="btn pri block" data-a="denovo">Tentar de novo</button><button class="link" data-a="sair">${I.out}Sair</button>`);
  const telaSemRede = e => cartaoEntrar(`<h1>Sem <span class="gold">conexão</span></h1><p class="mute">${esc(erroTxt(e) || 'Não deu para abrir o estoque. Tente de novo.')}</p>
        <button class="btn pri block" data-a="denovo">Tentar de novo</button><button class="link" data-a="sair">${I.out}Sair</button>`);
  /* sem banco, nada chega ao cliente: isso fica escrito em toda tela */
  const AVISO_DEMO = '<b>Demonstração: não publica.</b> O que você muda aqui fica salvo só neste aparelho. Os clientes continuam vendo o site como estava.';
  const telaEntrar = () => `<main class="pn-login">
      <div class="pn-login-card">
        <span class="em">${EMBLEM}</span>
        <span class="kick">Área da loja</span>
        <h1>Painel da<br><span class="gold">GIH Autos</span></h1>
        <p class="mute">Cadastre carros, troque fotos e preços, marque vendidos e acompanhe a preparação, no computador ou no celular.</p>
        <button class="btn pri block" data-a="entrar">Entrar na demonstração</button>
        <p class="pn-demo solto">${AVISO_DEMO}</p>
        <a class="link" href="./">${I.left} Voltar para o site</a>
      </div>
    </main>`;

  /* ---------------- moldura: menu lateral (computador) e barra de baixo (celular) ---------------- */
  const NAV = [['estoque', 'Estoque', 'lista', '#/inicio'], ['preparacao', 'Preparação', 'tool', '#/preparacao'], ['procurados', 'Mais procurados', 'grafico', '#/procurados']];
  function moldura() {
    app.innerHTML = `<aside class="pn-side">
        <a class="pn-brand" href="#/inicio"><span class="em">${EMBLEM}</span><b>GIH<small>Painel da loja</small></b></a>
        <button class="btn pri pn-novo" data-a="novo" data-g="novo" data-dica="Cadastrar carro (tecla N)">${I.plus}<span>Cadastrar carro</span><kbd>N</kbd></button>
        <nav aria-label="Painel">${NAV.map(([k, t, ic, h]) => `<a href="${h}" data-nav="${k}" ${k === 'preparacao' ? 'data-g="nav-prep"' : ''} data-dica="${t}">${I[ic]}<span>${t}</span><i class="qt" data-qt="${k}"></i></a>`).join('')}</nav>
        <div class="pe">
          <button data-a="ajuda" data-g="ajuda" data-dica="O que você quer fazer?">${I.help}<span>Ajuda</span></button>
          <a href="./" target="_blank" rel="noopener" data-dica="Ver o site da loja">${I.ext}<span>Ver o site</span></a>
          <button data-a="sair" data-dica="Sair do painel">${I.out}<span>Sair</span></button>
          <p>${N.ligado ? `Conectado ao banco da loja.<br>${esc(N.usuario.email)}` : 'Demonstração: não publica no site.'}</p>
        </div>
      </aside>
      <header class="pn-top"><a class="pn-brand" href="#/inicio"><span class="em">${EMBLEM}</span><b>GIH<small>Painel da loja</small></b></a>
        <div class="pn-top-r"><a class="ico-btn" href="./" target="_blank" rel="noopener" aria-label="Ver o site da loja">${I.ext}</a><button class="ico-btn" data-a="sair" aria-label="Sair">${I.out}</button></div></header>
      ${N.ligado ? '' : `<p class="pn-demo" role="note">${AVISO_DEMO}</p>`}
      <main id="tela" class="pn-main" tabindex="-1"></main>
      <nav class="pn-tab" aria-label="Painel">
        <a href="#/inicio" data-nav="estoque">${I.lista}<span>Estoque</span></a>
        <a href="#/preparacao" data-nav="preparacao" data-g="nav-prep">${I.tool}<span>Preparação</span></a>
        <button class="mais" data-a="novo" data-g="novo" aria-label="Cadastrar carro">${I.plus}</button>
        <a href="#/procurados" data-nav="procurados">${I.grafico}<span>Procurados</span></a>
        <button data-a="ajuda" data-g="ajuda">${I.help}<span>Ajuda</span></button>
      </nav>`;
  }
  function pintaNav() {
    $$('[data-nav]').forEach(a => { const on = a.dataset.nav === rotaKey; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const n = M.filter(m => m.status === 'preparando').length;
    const q = $('[data-qt=preparacao]'); if (q) { q.textContent = n || ''; }
    const q2 = $('[data-qt=estoque]'); if (q2) q2.textContent = M.filter(m => m.status !== 'vendido').length || '';
  }

  /* ---------------- ESTOQUE ---------------- */
  const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
  const ABAS = [['todos', 'Todos'], ['disponivel', 'No site'], ['preparando', 'Preparando'], ['reservado', 'Reservados'], ['vendido', 'Vendidos']];
  const ORDENS = [['', 'Mais recentes'], ['modelo', 'Nome'], ['preco', 'Preço'], ['ano', 'Ano'], ['km', 'Km'], ['dias', 'Dias no pátio']];
  function dias(m) {
    if (!m.entrada) return null;
    const ini = new Date(m.entrada + 'T12:00:00'); if (isNaN(ini)) return null;
    const fim = m.status === 'vendido' && m.vendidoEm ? new Date(m.vendidoEm) : new Date();
    return Math.max(0, Math.round((new Date(isoLocal(fim) + 'T12:00:00') - ini) / 864e5));
  }
  const diasTxt = m => { const d = dias(m); return d === null ? '—' : d === 0 ? 'hoje' : d === 1 ? '1 dia' : d + ' dias'; };
  function filtrar() {
    const ordem = { preparando: 0, disponivel: 1, reservado: 2, vendido: 3 };
    let r = M.slice();
    if (F.st !== 'todos') r = r.filter(m => m.status === F.st);
    if (F.q.trim()) { const q = sem(F.q).split(/\s+/).filter(Boolean); r = r.filter(m => { const a = sem([m.marca, m.modelo, m.versao, m.ano, m.cor, m.placa].join(' ')); return q.every(t => a.includes(t)); }); }
    const padrao = (a, b) => ((b.criadoEm || 0) - (a.criadoEm || 0)) || (ordem[a.status] - ordem[b.status]) || (!!b.destaque - !!a.destaque) || nome(a).localeCompare(nome(b));
    if (!S.k) return r.sort(padrao);
    const v = { modelo: m => nome(m).toLowerCase(), preco: m => m.preco, ano: m => m.ano, km: m => m.km, dias: m => { const d = dias(m); return d === null ? -1 : d; } }[S.k];
    return r.sort((a, b) => { const x = v(a), y = v(b); return (x < y ? -1 : x > y ? 1 : 0) * S.d || padrao(a, b); });
  }
  function telaEstoque() {
    return `<div class="pn-head"><div><span class="kick">${saudacao()}</span><h1>Estoque <span class="gold">da loja</span></h1></div>
        <div class="fld pn-q"><span class="lupa">${I.search}</span><input id="pq" data-c="q" type="search" placeholder="Buscar por modelo, marca, ano ou cor" aria-label="Buscar no estoque" value="${esc(F.q)}" autocomplete="off"></div></div>
      <div class="pn-abas" role="group" aria-label="Filtrar por situação" data-g="filtros">${ABAS.map(([k, t]) => `<button class="${k}" data-a="fst" data-v="${k}"><b data-n="${k}"></b><span>${t}</span></button>`).join('')}</div>
      <div class="fld sel pn-ord"><label for="pord">Ordenar</label><select id="pord" data-c="ord">${ORDENS.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></div>
      ${N.ligado && N.vazio ? `<section class="pn-box pn-leva"><div><h2>O banco ainda está vazio</h2><p class="mute">Leve os carros deste aparelho para o banco, ou cadastre o primeiro. Até lá, o site mostra os carros de exemplo.</p></div><button class="btn pri" data-a="levar">Levar os carros</button></section>` : ''}
      <section class="pn-lista" id="lista" data-g="lista" aria-label="Carros"></section>
      <p class="pn-foot">${N.ligado ? `<button class="link" data-a="backup">${I.box}Baixar backup dos carros</button>${!N.vazio && temLocal ? `<button class="link" data-a="levar">${I.ordem}Levar carros salvos neste aparelho</button>` : ''}` : `<button class="link" data-a="restaurar">${I.gira}Restaurar dados de exemplo</button>`}</p>`;
  }
  /* redesenha só a lista e os números: nada mais se mexe na tela */
  function pintaLista(entrada) {
    const box = $('#lista'); if (!box) return;
    ABAS.forEach(([k]) => { const b = $(`[data-n=${k}]`); if (b) b.textContent = k === 'todos' ? M.length : M.filter(m => m.status === k).length; });
    $$('.pn-abas button').forEach(b => { const on = b.dataset.v === F.st; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    const o = $('#pord'); if (o) o.value = S.k;
    const r = filtrar();
    box.innerHTML = !r.length ? `<div class="empty"><h3>Nenhum carro aqui</h3><p class="mute">${F.q ? 'Tente outra palavra na busca' : 'Troque o filtro'} ou cadastre um carro.</p><button class="btn sm" data-a="limpaf" style="margin-top:16px">Ver todos</button></div>`
      : CEL.matches ? `<div class="pn-cards">${r.map(itemHTML).join('')}</div>` : tabelaHTML(r);
    box.classList.toggle('entra', !!entrada);
    if (destacar) { const el = $(`[data-id="${CSS.escape(destacar)}"]`, box); if (el) { el.classList.add('salvo'); if (entrada) el.scrollIntoView({ block: 'nearest' }); } destacar = ''; }
    pintaNav();
  }
  const fotoMini = m => `<span class="ph">${m.fotos.length ? `<img src="${thumb(m.fotos[0])}" alt="" loading="lazy">` : I.cam}</span>`;
  const seloNovo = m => (ehNovo(m) ? '<em class="novo">Novo</em>' : '') + (aConfirmar(m).length ? ` <em class="novo ex">${exemplo(m) ? 'Exemplo' : 'A confirmar'}</em>` : '');
  const precoHTML = m => `<button class="ed" data-a="preco" data-g="preco" data-id="${esc(m.id)}" data-dica="Mudar o preço" aria-label="Mudar o preço do ${esc(nome(m))}, hoje ${brl(m.preco)}">${brl(m.preco)}${I.edit}</button>`;
  const situHTML = m => `<span class="st ${m.status}"><select data-c="st" data-g="situacao" data-id="${esc(m.id)}" aria-label="Situação do ${esc(nome(m))}">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${m.status === k ? 'selected' : ''}>${v.nome}</option>`).join('')}</select></span>`;
  const starHTML = m => `<button class="ico-btn star ${m.destaque ? 'on' : ''}" data-a="dest" data-id="${esc(m.id)}" aria-pressed="${!!m.destaque}" data-dica="${m.destaque ? 'Tirar dos destaques' : 'Pôr nos destaques'}" aria-label="${m.destaque ? 'Tirar dos destaques' : 'Pôr nos destaques'}">${I.star}</button>`;
  const prepMini = m => { const p = prepFeito(m); return m.status === 'preparando' || (p > 0 && p < PREP.length && m.status !== 'vendido') ? `<a class="prep" href="#/preparacao"><i style="--p:${p / PREP.length * 100}%"></i>${p} de ${PREP.length} prontas</a>` : ''; };
  const noSite = m => m.status === 'disponivel' || m.status === 'reservado';
  function tabelaHTML(r) {
    const th = (k, t, c = '') => `<th class="${c}" aria-sort="${S.k === k ? (S.d > 0 ? 'ascending' : 'descending') : 'none'}"><button data-a="ord" data-v="${k}" class="${S.k === k ? 'on' : ''}">${t}<i class="${S.k === k && S.d < 0 ? 'desce' : ''}"></i></button></th>`;
    return `<table class="pn-tb"><thead><tr>${th('modelo', 'Carro')}${th('ano', 'Ano', 'n')}${th('km', 'Km', 'n')}${th('preco', 'Preço', 'n')}<th>Situação</th>${th('dias', 'No pátio', 'n')}<th class="ac"><span class="sr">Ações</span></th></tr></thead><tbody>${r.map(m => {
      const d = dias(m), h = `#/carro/${encodeURIComponent(m.id)}`;
      return `<tr data-id="${esc(m.id)}" class="st-${m.status}">
        <td class="car"><a href="${h}" data-g="carro">${fotoMini(m)}<span class="nm"><b>${esc(nome(m))}${seloNovo(m)}</b><small>${esc([m.versao, m.cor].filter(Boolean).join(' · ')) || 'sem versão'}</small></span></a></td>
        <td class="n">${m.ano || '—'}</td><td class="n">${num(m.km)}</td>
        <td class="n pr">${precoHTML(m)}</td>
        <td class="si">${situHTML(m)}${prepMini(m)}</td>
        <td class="n ${d > 60 && m.status !== 'vendido' ? 'parado' : ''}" ${d > 60 && m.status !== 'vendido' ? 'data-dica="Parado há mais de 60 dias"' : ''}>${diasTxt(m)}</td>
        <td class="ac"><div>${starHTML(m)}<a class="ico-btn" href="${h}" data-dica="Editar tudo" aria-label="Editar ${esc(nome(m))}">${I.edit}</a><button class="ico-btn" data-a="dup" data-id="${esc(m.id)}" data-dica="Duplicar" aria-label="Duplicar ${esc(nome(m))}">${I.copy}</button>${noSite(m) ? `<a class="ico-btn" href="./#/carro/${encodeURIComponent(m.id)}" target="_blank" rel="noopener" data-dica="Ver no site" aria-label="Ver ${esc(nome(m))} no site">${I.eye}</a>` : `<span class="ico-btn off" data-dica="Não está no site">${I.eye}</span>`}<button class="ico-btn del" data-a="excluir" data-id="${esc(m.id)}" data-dica="Excluir" aria-label="Excluir ${esc(nome(m))}">${I.trash}</button></div></td>
      </tr>`; }).join('')}</tbody></table>`;
  }
  const itemHTML = m => `<article class="pn-item st-${m.status}" data-id="${esc(m.id)}">
      <a class="ab" href="#/carro/${encodeURIComponent(m.id)}" data-g="carro">${fotoMini(m)}<span class="nm"><b>${esc(nome(m))}${seloNovo(m)}</b><small>${[m.ano, num(m.km) + ' km', diasTxt(m) === '—' ? '' : diasTxt(m) === 'hoje' ? 'chegou hoje' : diasTxt(m) + ' no pátio'].filter(Boolean).join(' · ')}</small></span></a>
      ${starHTML(m)}
      <div class="lin"><span class="pr">${precoHTML(m)}</span>${situHTML(m)}</div>${prepMini(m)}
    </article>`;

  /* preço na própria lista */
  function abrePreco(btn) {
    const m = byId(btn.dataset.id); if (!m) return;
    const cel = btn.parentNode; let fim = false;
    cel.innerHTML = `<span class="ed-wrap">R$<input class="ed-in" inputmode="numeric" enterkeyhint="done" aria-label="Novo preço do ${esc(nome(m))}" value="${num(m.preco)}"></span>`;
    const inp = $('input', cel); inp.focus(); inp.select();
    A.aviso('preco-abriu');
    const volta = () => { if (cel.isConnected) cel.innerHTML = precoHTML(byId(m.id) || m); };
    const sai = async salvar => {
      if (fim) return; fim = true;
      const v = +inp.value.replace(/\D/g, '') || 0;
      if (!salvar || v === m.preco) { volta(); A.aviso('preco-fechou'); return; }
      if (!v) { volta(); A.aviso('preco-fechou'); return toast('O preço não pode ficar vazio'); }
      try { await mudar(l => { const c = l.find(x => x.id === m.id); if (c) c.preco = v; }); } catch (e) { volta(); return falhou(e); }
      if (S.k === 'preco') pintaLista(); else volta();
      const li = $(`[data-id="${CSS.escape(m.id)}"]`, $('#lista')); if (li) { li.classList.remove('salvo'); void li.offsetWidth; li.classList.add('salvo'); }
      A.aviso('preco');
      toast(`${m.modelo}: de ${brl(m.preco)} para ${brl(v)}`, { acao: 'Desfazer', fn: () => desfaz(m.id, { preco: m.preco }) });
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sai(true); } if (e.key === 'Escape') { e.stopPropagation(); sai(false); } });
    inp.addEventListener('blur', () => sai(true));
  }
  async function desfaz(id, campos) {
    try { await mudar(l => { const c = l.find(x => x.id === id); if (c) Object.assign(c, campos); }); } catch (e) { return falhou(e); }
    destacar = id; repinta(); toast('Desfeito');
  }
  function repinta() { if (rotaKey === 'estoque') pintaLista(); else if (rotaKey === 'preparacao') { $('#tela').innerHTML = telaPreparacao(); pintaNav(); } else pintaNav(); }

  /* só comemora "no site" quando está mesmo no site */
  const festejo = nm => N.ligado ? festa(`${nm} no site!`, 'Os clientes já podem ver o anúncio') : festa(`${nm} pronto!`, 'Demonstração: só aparece neste aparelho');

  /* situação: usada na lista e na preparação */
  async function mudaSituacao(id, v) {
    const m = byId(id); if (!m || m.status === v) return;
    const antes = { status: m.status, destaque: !!m.destaque, vendidoEm: m.vendidoEm || null };
    try { await mudar(l => { const c = l.find(x => x.id === id); if (!c) return; aplicaSituacao(c, v); }); } catch (e) { repinta(); return falhou(e); }
    destacar = id; repinta();
    if (v === 'disponivel' && antes.status === 'preparando') festejo(m.modelo);
    const foi = { disponivel: N.ligado ? `${m.modelo} está no site` : `${m.modelo} disponível, só neste aparelho`, reservado: `${m.modelo} reservado: aparece com selo`, vendido: `${m.modelo} vendido! Saiu do site`, preparando: `${m.modelo} em preparação: saiu do site` }[v];
    toast(foi, { acao: 'Desfazer', fn: () => desfaz(id, antes) });
    if (v === 'vendido') A.aviso('vendido');
    if (v === 'preparando') A.aviso('pos-prep');
  }
  function aplicaSituacao(c, v) {
    c.status = v;
    if (v === 'vendido') { c.destaque = false; c.vendidoEm = Date.now(); } else delete c.vendidoEm;
  }
  async function excluir(id) {
    const m = byId(id); if (!m) return false;
    const v = await modal({ titulo: `Excluir o ${esc(m.modelo)}?`, texto: 'Ele some do estoque e do site. Se foi vendido, marque como “Vendido”: assim ele fica no histórico da loja.', botoes: [{ t: 'Cancelar', v: '', cls: 'ghost' }, { t: 'Excluir', v: 'sim', cls: 'danger', ic: I.trash }] });
    if (v !== 'sim') return false;
    let i = -1, tirado = null;
    try { await mudar(l => { i = l.findIndex(x => x.id === id); if (i >= 0) [tirado] = l.splice(i, 1); }); } catch (e) { falhou(e); return false; }
    toast(`${m.modelo} excluído`, { acao: 'Desfazer', fn: async () => { try { await mudar(l => { if (!l.some(x => x.id === id)) l.splice(i, 0, tirado); }); } catch (e) { return falhou(e); } destacar = id; repinta(); toast('Carro de volta ao estoque'); } });
    return true;
  }

  /* ---------------- PREPARAÇÃO ---------------- */
  function telaPreparacao() {
    const fazendo = M.filter(m => m.status === 'preparando');
    const falta = M.filter(m => noSite(m) && prepFeito(m) > 0 && prepFeito(m) < PREP.length);
    const livres = M.filter(m => noSite(m));
    return `<div class="pn-head"><div><span class="kick">Do pátio para o anúncio</span><h1>Prepa<span class="gold">ração</span></h1></div>
        <div class="fld sel pn-porprep" data-g="por-prep"><label for="pprep">Pôr um carro em preparação</label><select id="pprep" data-c="porprep"><option value="">Escolher carro…</option>${livres.map(m => `<option value="${esc(m.id)}">${esc(nome(m))} ${m.ano || ''}</option>`).join('')}</select></div></div>
      ${fazendo.length ? `<div class="pn-preps">${fazendo.map(prepHTML).join('')}</div>` : `<div class="empty"><h3>Nenhum carro em preparação</h3><p class="mute">Carro que chega e ainda não está pronto para anunciar fica aqui, escondido do site, até passar pelas 5 etapas.</p></div>`}
      ${falta.length ? `<h2 class="pn-sub">No site, com etapa faltando</h2><div class="pn-preps">${falta.map(prepHTML).join('')}</div>` : ''}`;
  }
  function prepHTML(m) {
    const p = prepFeito(m), ok = p === PREP.length;
    return `<article class="pn-prepc ${ok ? 'pronto' : ''}" data-id="${esc(m.id)}">
      <a class="ab" href="#/carro/${encodeURIComponent(m.id)}">${fotoMini(m)}<span class="nm"><b>${esc(nome(m))}${seloNovo(m)}</b><small>${[m.ano, brl(m.preco), diasTxt(m) === '—' ? '' : diasTxt(m) === 'hoje' ? 'chegou hoje' : diasTxt(m) + ' no pátio'].filter(Boolean).join(' · ')}</small></span></a>
      <div class="etapas" data-g="etapas" role="group" aria-label="Etapas do ${esc(nome(m))}">${PREP.map(([k, t, c]) => `<button class="${m.prep[k] ? 'on' : ''}" data-a="etapa" data-id="${esc(m.id)}" data-v="${k}" aria-pressed="${!!m.prep[k]}" data-dica="${t}"><span class="ck">${I.check}</span>${c}</button>`).join('')}</div>
      <div class="fimp">${m.status === 'preparando' ? `<button class="btn sm ${ok ? 'pri' : 'ghost'}" data-a="publicar" data-id="${esc(m.id)}">${ok ? 'Publicar no site' : 'Publicar assim mesmo'}</button>` : `<span class="pill ${m.status}">${ST[m.status].nome}</span>`}<small>${p} de ${PREP.length}</small></div>
    </article>`;
  }

  /* ---------------- MAIS PROCURADOS ---------------- */
  function telaProcurados() {
    const met = window.GIH.metricas();
    const r = M.filter(m => m.status !== 'vendido').map(m => { const x = met[m.id] || {}; return { m, v: x.v || 0, w: x.w || 0 }; }).filter(x => x.v || x.w).sort((a, b) => (b.w * 5 + b.v) - (a.w * 5 + a.v));
    const mx = Math.max(1, ...r.map(x => x.v));
    return `<div class="pn-head"><div><span class="kick">O que os clientes olham</span><h1>Mais <span class="gold">procurados</span></h1></div></div>
      ${r.length ? `<ol class="pn-rank">${r.map(({ m, v, w }, i) => `<li><span class="pos">${i + 1}</span>${fotoMini(m)}<span class="nm"><b>${esc(nome(m))}</b><small>${m.ano || ''} · ${brl(m.preco)}</small></span><span class="bar"><i style="--p:${v / mx * 100}%"></i></span><span class="mt" data-dica="Visitas ao anúncio">${I.eye}${num(v)}</span><span class="mt w" data-dica="Cliques no WhatsApp">${I.wa}${num(w)}</span></li>`).join('')}</ol>`
        : `<div class="empty"><h3>Ainda sem visitas</h3><p class="mute">Abra alguns carros no site e volte aqui: aparecem os mais vistos e os que mais geram conversa no WhatsApp.</p><a class="btn sm" href="./" target="_blank" rel="noopener" style="margin-top:16px">${I.ext}Abrir o site</a></div>`}
      <p class="fine">${N.ligado ? 'Por enquanto, os números contam só as visitas feitas neste aparelho.' : 'Nesta demonstração os números contam só as visitas feitas neste aparelho.'}</p>`;
  }

  /* ---------------- CADASTRO ---------------- */
  function novoCarro(base) {
    return Object.assign({ id: '', marca: '', modelo: '', versao: '', ano: '', km: '', preco: '', motor: '', cambio: '', combustivel: '', estilo: '', cor: '', portas: 4, placa: '', fotos: [], destaque: false, status: 'disponivel', opcionais: [], descricao: '', frames360: [], prep: {}, entrada: isoLocal(new Date()) }, base || {});
  }
  function comeca(c) { E = c; E0 = JSON.parse(JSON.stringify(c)); dirty = false; erros = {}; autoCat = false; }
  const campo = (k, label, attrs = '', cls = '', obr) => `<div class="fld ${cls} ${erros[k] ? 'err' : ''}"><label for="e_${k}">${label}${obr ? ' <i class="ob" title="Obrigatório">*</i>' : ''}</label><input id="e_${k}" data-f="${k}" value="${esc(k === 'km' || k === 'preco' ? (E[k] === '' ? '' : num(E[k])) : E[k])}" ${attrs} ${obr ? 'aria-required="true"' : ''} autocomplete="off">${erros[k] ? `<small class="er">${erros[k]}</small>` : ''}</div>`;
  const escolha = (k, label, opts, cls = '') => `<div class="fld sel ${cls}"><label for="e_${k}">${label}</label><select id="e_${k}" data-f="${k}"><option value="">Escolher</option>${(E[k] && !opts.some(o => o[0] === E[k]) ? opts.concat([[E[k], E[k]]]) : opts).map(([v, t]) => `<option value="${esc(v)}" ${E[k] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
  const listas = () => `<datalist id="lmarcas">${[...new Set(M.map(m => m.marca).concat(Object.keys(MODELOS)))].filter(Boolean).sort().map(x => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="lmodelos">${modelosOpt()}</datalist>`;
  const modelosOpt = () => (E.marca ? marcaLista(E.marca) : Object.values(MODELOS).flat()).map(x => `<option value="${esc(x[0])}">`).join('');
  const essenciais = () => campo('marca', 'Marca', 'placeholder="Ex.: Chevrolet" list="lmarcas" enterkeyhint="next"', '', 1) + campo('modelo', 'Modelo', 'placeholder="Ex.: Onix" list="lmodelos" enterkeyhint="next"', '', 1);
  const anoKm = () => campo('ano', 'Ano', 'inputmode="numeric" maxlength="4" placeholder="Ex.: 2021" enterkeyhint="next"', '', 1) + campo('km', 'Km', 'inputmode="numeric" placeholder="Ex.: 45.000" enterkeyhint="next"', '', 1);
  const precoCampo = () => `<div class="fld pn-price ${erros.preco ? 'err' : ''}"><label for="e_preco">Preço à vista <i class="ob" title="Obrigatório">*</i></label><span class="rs">R$<input id="e_preco" data-f="preco" inputmode="numeric" value="${E.preco ? num(E.preco) : ''}" placeholder="0" aria-required="true" autocomplete="off" enterkeyhint="done"></span>${erros.preco ? `<small class="er">${erros.preco}</small>` : ''}</div><p class="fine" id="eparc">${parcTxt()}</p>`;
  const parcTxt = () => E.preco ? `No site aparece também: ${L.financiamento.maxParcelas}x de ${brl(parcelaFin(E))}, com 30% de entrada.` : 'A parcela aparece sozinha no anúncio.';

  function caixaFotos() {
    return `<section class="pn-box" data-g="fotos"><div class="pn-box-h"><h2>Fotos</h2><span class="mute" id="efotn"></span></div>
      <div class="pn-fotos" id="efotos"></div>
      <div class="pn-up">
        <label class="btn pri so-cel" tabindex="0">${I.cam}Tirar foto<input type="file" accept="image/*" capture="environment" data-c="fotos" class="sr" tabindex="-1"></label>
        <label class="btn ghost" tabindex="0">${I.img}<span class="so-cel">Galeria</span><span class="so-pc">Escolher fotos</span><input type="file" accept="image/*" multiple data-c="fotos" class="sr" tabindex="-1"></label>
      </div>
      <p class="fine" id="efotst" role="status">A primeira foto é a capa. O painel diminui cada foto para o site abrir rápido.</p>
      <details class="pn-capa" ${E.fotos.length ? '' : 'open'}><summary>Como é uma capa boa</summary><div>
        <figure class="ok"><img src="assets/img/carros/renault-duster-b-t.webp" alt="Carro visto de lado, em diagonal, quase inteiro" loading="lazy"><figcaption>${I.check}Carro inteiro, de longe, em diagonal</figcaption></figure>
        <figure class="no"><img src="assets/img/carros/renault-duster-t.webp" alt="Só a frente do carro, bem de perto" loading="lazy"><figcaption>${I.x}Só a frente, de perto demais</figcaption></figure></div></details>
    </section>`;
  }
  const caixaOpc = () => `<section class="pn-box" data-g="opcionais"><div class="pn-box-h"><h2>Opcionais</h2><span class="mute">marque o que o carro tem</span></div>
      <div class="pn-opc" id="eopc">${opcHTML()}</div>
      <div class="pn-mais"><div class="fld"><label for="e_outro">Outro opcional</label><input id="e_outro" placeholder="Ex.: Engate, som premium" autocomplete="off" enterkeyhint="done"></div><button class="btn ghost" type="button" data-a="addopc">${I.plus}Adicionar</button></div></section>`;
  function opcHTML() {
    const tem = E.opcionais.map(sem), extra = E.opcionais.filter(o => !OPC.some(x => sem(x) === sem(o)));
    return OPC.map(o => [o, tem.includes(sem(o))]).concat(extra.map(o => [o, true])).map(([o, on]) => `<button type="button" class="${on ? 'on' : ''}" data-a="opc" data-v="${esc(o)}" aria-pressed="${on}">${I.check}${esc(o)}</button>`).join('');
  }
  const caixaDesc = () => `<section class="pn-box"><div class="pn-box-h"><h2>Sobre este carro</h2><span class="mute">opcional</span></div><div class="fld"><label for="e_desc">Texto do anúncio</label><textarea id="e_desc" data-f="descricao" rows="4" placeholder="Estado, revisões, pneus, diferenciais…">${esc(E.descricao)}</textarea></div></section>`;
  const chaveDest = () => `<label class="pn-sw"><input type="checkbox" data-f="destaque" ${E.destaque ? 'checked' : ''}><span></span>Destaque da semana <small class="mute">aparece primeiro no site</small></label>`;

  /* carro com dado de exemplo: a loja confere e tira o selo aqui */
  const chaveConf = () => (E0 && aConfirmar(E0).length) ? `<label class="pn-sw conf"><input type="checkbox" data-f="conferido" ${aConfirmar(E).length ? '' : 'checked'}><span></span><b>Conferi com a loja: os dados são reais<small class="mute">tira o selo “${exemplo(E0) ? 'Exemplo' : 'Dados a confirmar'}” do site</small></b></label>` : '';

  /* ---- tela completa (computador, e "mais detalhes" no celular) ---- */
  function telaForm() {
    const novo = !E.id, p = prepFeito(E);
    return `<div class="pn-barra"><a class="volta" href="#/inicio">${I.left}<span>Estoque</span></a><b id="etit">${titForm()}</b>
        <div class="r"><button class="ico-btn so-cel" data-a="ajuda" aria-label="Ajuda">${I.help}</button>
        ${novo ? '' : `${noSite(E) ? `<a class="btn sm ghost so-pc" href="./#/carro/${encodeURIComponent(E.id)}" target="_blank" rel="noopener">${I.eye}Ver no site</a>` : ''}<button class="btn sm ghost so-pc" data-a="dup" data-id="${esc(E.id)}">${I.copy}Duplicar</button><button class="btn sm ghost danger so-pc" data-a="excluir" data-id="${esc(E.id)}">${I.trash}Excluir</button>`}
        <button class="btn pri sm so-pc" data-a="salvar" data-g="salvar">${I.check}${novo ? 'Salvar carro' : 'Salvar mudanças'}<kbd>Ctrl S</kbd></button></div></div>
      <div class="pn-form"><div class="esq">
        ${caixaFotos()}
        <section class="pn-box" data-g="dados"><div class="pn-box-h"><h2>Dados do carro</h2><span class="mute"><i class="ob">*</i> obrigatório</span></div>
          <div class="pn-grid">${essenciais()}${campo('versao', 'Versão', 'placeholder="Ex.: LT 1.0 Turbo"', 'dupla')}${anoKm()}${campo('cor', 'Cor', 'placeholder="Ex.: Branco"')}${campo('motor', 'Motor', 'placeholder="Ex.: 1.0 Turbo"')}
          ${escolha('cambio', 'Câmbio', CAMBIOS.map(x => [x, x]))}${escolha('combustivel', 'Combustível', COMBS.map(x => [x, x]))}${escolha('estilo', 'Categoria', Object.entries(EST).map(([k, v]) => [k, v.nome]))}${campo('placa', 'Final da placa', 'inputmode="numeric" maxlength="1" placeholder="Ex.: 7"')}${campo('entrada', 'Chegou na loja em', `type="date" max="${isoLocal(new Date())}"`)}</div>${listas()}</section>
        <section class="pn-box" data-g="valor"><div class="pn-box-h"><h2>Preço${novo ? '' : ' e situação'}</h2></div>${precoCampo()}
          ${novo ? '' : `<div class="pn-st" role="group" aria-label="Situação">${Object.entries(ST).map(([k, v]) => `<button type="button" class="${E.status === k ? 'on' : ''} ${k}" data-a="est" data-v="${k}" aria-pressed="${E.status === k}"><b>${v.nome}</b><small>${v.dica}</small></button>`).join('')}</div>`}
          ${chaveDest()}${chaveConf()}</section>
        ${caixaOpc()}${caixaDesc()}
        <section class="pn-box"><div class="pn-box-h"><h2>Preparação</h2><span class="mute" id="eprepn">${p} de ${PREP.length}</span></div>
          <div class="pn-prep">${PREP.map(([k, t]) => `<button type="button" class="${E.prep[k] ? 'on' : ''}" data-a="prep" data-v="${k}" aria-pressed="${!!E.prep[k]}"><span class="ck">${I.check}</span>${t}</button>`).join('')}</div></section>
        ${novo ? '' : `<div class="so-cel pn-extra">${noSite(E) ? `<a class="btn sm ghost" href="./#/carro/${encodeURIComponent(E.id)}" target="_blank" rel="noopener">${I.eye}Ver no site</a>` : ''}<button class="btn sm ghost" data-a="dup" data-id="${esc(E.id)}">${I.copy}Duplicar</button><button class="btn sm ghost danger" data-a="excluir" data-id="${esc(E.id)}">${I.trash}Excluir</button></div>`}
      </div>
      <aside class="dir so-pc"><span class="rot">Prévia: assim aparece no site</span><div id="previa"></div><ul class="pn-falta" id="efalta"></ul></aside></div>
      <div class="pn-save so-cel"><button class="btn pri block" data-a="salvar" data-g="salvar">${I.check}${novo ? 'Salvar carro' : 'Salvar mudanças'}</button></div>`;
  }
  const titForm = () => E.id ? `Editar ${esc(nome(E))}` : nome(E) ? `Novo: ${esc(nome(E))}` : 'Cadastrar carro';

  /* ---- cadastro rápido (celular) ---- */
  const PASSOS = ['Fotos', 'Dados e preço', 'Conferir'];
  function telaRapido(n) {
    const corpo = n === 1 ? caixaFotos() + `<button class="btn pri block pn-segue" data-a="rap" data-v="2" data-g="segue">${E.fotos.length ? 'Continuar' : 'Continuar sem foto'}${I.arrow}</button>`
      : n === 2 ? `<section class="pn-box" data-g="dados"><div class="pn-grid">${essenciais()}${anoKm()}</div>${precoCampo()}${listas()}</section><button class="btn pri block pn-segue" data-a="rap" data-v="3">Continuar${I.arrow}</button>`
        : `<p class="mute">É assim que o cliente vai ver:</p><div id="previa"></div>
          <div class="pn-fim"><button class="btn pri block" data-a="grava" data-v="disponivel" data-g="salvar">${I.check}Publicar no site</button>
          <button class="btn ghost block" data-a="grava" data-v="preparando">Deixar em preparação</button>
          <a class="link" href="#/carro/novo">${I.edit}Pôr mais detalhes</a><p class="fine">Câmbio, cor, opcionais e texto podem ficar para depois.</p></div>`;
    return `<div class="pn-barra"><a class="volta" href="${n === 1 ? '#/inicio' : '#/rapido/' + (n - 1)}">${I.left}<span class="sr">Voltar</span></a><b>Cadastro rápido</b><div class="r"><button class="ico-btn" data-a="ajuda" aria-label="Ajuda">${I.help}</button></div></div>
      <ol class="pn-passos">${PASSOS.map((t, i) => `<li class="${i + 1 === n ? 'on' : i + 1 < n ? 'ok' : ''}" ${i + 1 === n ? 'aria-current="step"' : ''}><i>${i + 1 < n ? I.check : i + 1}</i>${t}</li>`).join('')}</ol>${corpo}`;
  }

  /* prévia, título e lista do que falta */
  let pvRaf = 0;
  function previa() {
    cancelAnimationFrame(pvRaf);
    pvRaf = requestAnimationFrame(() => {
      if (!E) return;
      const t = $('#etit'); if (t) t.innerHTML = titForm();
      const pc = $('#eparc'); if (pc) pc.textContent = parcTxt();
      const pv = $('#previa'); if (pv) {
        const chave = E.fotos[0] ? thumb(E.fotos[0]) : '';
        const velho = $('.ph', pv), html = cardHTML(Object.assign({}, E, { km: E.km, preco: E.preco || 0, status: E.id ? E.status : 'disponivel', criadoEm: E.id ? E.criadoEm : Date.now() }), { previa: true });
        /* mantém a foto na tela enquanto se digita, para não piscar */
        if (velho && pv.dataset.capa === chave) { const tmp = document.createElement('div'); tmp.innerHTML = html; $('.ph .tags', velho).innerHTML = $('.ph .tags', tmp).innerHTML; const cc = $('.cc', velho), cn = $('.cc', tmp); if (cc) cc.remove(); if (cn) velho.append(cn); $('.bd', pv).replaceWith($('.bd', tmp)); }
        else { pv.innerHTML = html; pv.dataset.capa = chave; }
        $$('img', pv).forEach(i => { if (i.complete && i.naturalWidth && !B.pendente(i)) { i.classList.add('ok'); encaixa(i); } });
      }
      const f = $('#efalta'); if (f) {
        const it = [[E.fotos.length, 'Foto de capa'], [E.marca && E.modelo, 'Marca e modelo'], [E.ano && E.km !== '', 'Ano e km'], [E.preco, 'Preço'], [E.fotos.length >= 3, '3 fotos ou mais'], [E.opcionais.length, 'Opcionais'], [E.descricao, 'Texto do anúncio']];
        f.innerHTML = it.map(([ok, x], i) => `<li class="${ok ? 'ok' : ''}"><i>${ok ? I.check : ''}</i>${x}${i > 3 ? '<small>ajuda a vender</small>' : ''}</li>`).join('');
      }
      const s = $('[data-g=segue]'); if (s) s.innerHTML = (E.fotos.length ? 'Continuar' : 'Continuar sem foto') + I.arrow;
    });
  }

  /* ---------------- fotos ---------------- */
  function pintaFotos(novasDe) {
    const g = $('#efotos'); if (!g) return;
    const n = E.fotos.length;
    g.innerHTML = E.fotos.map((ft, i) => `<div class="pf-item ${i === 0 ? 'capa' : ''} ${novasDe != null && i >= novasDe ? 'nv' : ''}" draggable="true" data-i="${i}"><img src="${thumb(ft)}" alt="Foto ${i + 1}" draggable="false">
        ${i === 0 ? '<span class="capa-t">Capa</span>' : `<button type="button" class="mk" data-a="capa" data-i="${i}">Tornar capa</button>`}
        <span class="mv">${i > 0 ? `<button type="button" data-a="mvf" data-i="${i}" data-d="-1" aria-label="Mover foto ${i + 1} para trás">${I.left}</button>` : ''}${i < n - 1 ? `<button type="button" data-a="mvf" data-i="${i}" data-d="1" aria-label="Mover foto ${i + 1} para a frente">${I.right}</button>` : ''}</span>
        <button type="button" class="rm" data-a="rmfoto" data-i="${i}" aria-label="Remover foto ${i + 1}">${I.x}</button></div>`).join('')
      + (n < MAX_FOTOS ? `<label class="pf-solta ${n ? '' : 'vazia'}">${I.img}<span class="so-pc"><b>${n ? 'Mais fotos' : 'Arraste as fotos para cá'}</b>${n ? 'arraste ou clique' : 'ou clique para escolher no computador'}</span><span class="so-cel"><b>${n ? 'Mais fotos' : 'Nenhuma foto ainda'}</b>${n ? '' : 'use os botões abaixo'}</span><input type="file" accept="image/*" multiple data-c="fotos" class="sr" tabindex="-1"></label>` : '');
    const q = $('#efotn'); if (q) q.textContent = n ? `${n} de até ${MAX_FOTOS}` : 'a primeira é a capa';
    previa();
  }
  /* diminui a foto no próprio aparelho antes de guardar */
  function carregar(file) {
    return new Promise((ok, err) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const gera = (max, q) => { const r = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * r); c.height = Math.round(im.naturalHeight * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); let d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', q); return d; };
        try { const o = { f: gera(1280, 0.8), t: gera(560, 0.76) }; ok(o); } catch (e) { err(e); } finally { URL.revokeObjectURL(url); }
      };
      im.onerror = () => { URL.revokeObjectURL(url); err(new Error('foto inválida')); };
      im.src = url;
    });
  }
  let recebendo = false;
  async function receber(lista) {
    if (!E) return;
    if (recebendo) return toast('Espere as fotos anteriores terminarem');
    const todas = Array.from(lista || []), fotos = todas.filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif|avif)$/i.test(f.name));
    if (!fotos.length) { if (todas.length) toast('Só dá para usar arquivos de foto'); return; }
    const cabem = fotos.slice(0, MAX_FOTOS - E.fotos.length), carro = E, de = E.fotos.length, st = $('#efotst');
    if (!cabem.length) return toast(`Cada carro pode ter até ${MAX_FOTOS} fotos`);
    recebendo = true; let ruim = 0, heic = 0;
    for (let i = 0; i < cabem.length; i++) {
      if (E !== carro) break;                 // saiu da tela no meio
      const s = $('#efotst') || st; if (s) s.innerHTML = `<b>Preparando foto ${i + 1} de ${cabem.length}…</b>`;
      try { carro.fotos.push(await carregar(cabem[i])); dirty = true; if (E === carro) pintaFotos(carro.fotos.length - 1); }
      catch (e) { ruim++; if (/hei[cf]/i.test(cabem[i].type + cabem[i].name)) heic++; }
    }
    recebendo = false;
    if (E !== carro) return;
    const ok = carro.fotos.length - de, s = $('#efotst');
    if (s) s.textContent = 'A primeira foto é a capa. Arraste ou use as setas para mudar a ordem.';
    if (heic) toast('Foto de iPhone em HEIC não abre neste navegador. Mande em JPG.', { longo: true });
    else if (ruim) toast(ruim === 1 ? 'Uma foto não abriu' : `${ruim} fotos não abriram`, { longo: true });
    else if (fotos.length > cabem.length) toast(`Entraram ${ok}: cada carro pode ter até ${MAX_FOTOS} fotos`, { longo: true });
    else toast(ok === 1 ? 'Foto adicionada' : `${ok} fotos adicionadas`);
    if (ok) A.aviso('fotos');
  }
  function moveFoto(de, para) {
    if (de === para || para < 0 || para >= E.fotos.length) return;
    const [f] = E.fotos.splice(de, 1); E.fotos.splice(para, 0, f); dirty = true; pintaFotos();
  }

  /* ---------------- conferir e salvar ---------------- */
  function conferir() {
    erros = {}; const ano = new Date().getFullYear();
    if (!E.marca) erros.marca = 'Escreva a marca';
    if (!E.modelo) erros.modelo = 'Escreva o modelo';
    if (!E.ano) erros.ano = 'Escreva o ano'; else if (E.ano < 1950 || E.ano > ano + 1) erros.ano = `Entre 1950 e ${ano + 1}`;
    if (E.km === '') erros.km = 'Escreva o km (zero, se for 0 km)';
    if (!E.preco) erros.preco = 'Escreva o preço';
    ['marca', 'modelo', 'ano', 'km', 'preco'].forEach(k => {
      const f = $(`[data-f=${k}]`)?.closest('.fld'); if (!f) return;
      f.classList.toggle('err', !!erros[k]); $('.er', f)?.remove();
      if (erros[k]) f.insertAdjacentHTML('beforeend', `<small class="er">${erros[k]}</small>`);
    });
    const ks = Object.keys(erros); if (!ks.length) return true;
    toast(ks.length === 1 ? erros[ks[0]] : `Faltam ${ks.length} campos obrigatórios`);
    const el = $(`[data-f=${ks[0]}]`); if (el) { el.focus({ preventScroll: true }); el.closest('.fld').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    return false;
  }
  const slug = t => sem(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let gravando = false;
  async function salvarCarro() {
    if (gravando || !E) return;
    if (recebendo) return toast('Espere as fotos terminarem');
    if (!conferir()) return;
    if (E.id) return gravar(E.status);
    const v = await modal({
      titulo: 'Publicar agora?', cls: 'pub',
      corpo: `<div class="pubc">${fotoMini(E)}<span class="nm"><b>${esc(nome(E))}</b><small>${E.ano} · ${brl(E.preco)}</small></span></div>${E.fotos.length ? '' : '<p class="av">Sem foto, o anúncio aparece com “Foto em breve”.</p>'}`,
      texto: N.ligado ? 'O carro já está preenchido. Publicado, ele aparece no site na hora.' : 'O carro já está preenchido. Nesta demonstração, ele aparece no site só neste aparelho.',
      botoes: [{ t: 'Deixar em preparação', v: 'preparando', cls: 'ghost' }, { t: 'Publicar no site', v: 'disponivel', cls: 'pri', ic: I.check }],
    });
    if (v) gravar(v);
  }
  async function gravar(status) {
    if (gravando || !E) return;
    if (!conferir()) { if (rotaKey === 'rapido3') location.hash = '#/rapido/2'; return; }
    gravando = true; const bts = $$('[data-a=salvar],[data-a=grava]'); if (N.ligado) bts.forEach(b => { b.disabled = true; });
    const c = JSON.parse(JSON.stringify(E)), antes = E0, novo = !c.id, era = novo ? '' : (byId(c.id) || {}).status;
    const publicou = status === 'disponivel' && (novo || era === 'preparando'), guiado = A.ativa;
    if (c.status !== status || novo) aplicaSituacao(c, status);
    if (c.status === 'vendido') c.destaque = false;
    try {
      await mudar(l => {
        if (novo) {
          const base = slug(`${c.marca} ${c.modelo} ${c.ano}`) || 'carro'; let id = base, n = 2;
          while (l.some(x => x.id === id)) id = base + '-' + n++;
          c.id = id; c.criadoEm = Date.now(); l.unshift(c);
        } else { const i = l.findIndex(x => x.id === c.id); if (i >= 0) l[i] = mescla(l[i], antes, c); else if (N.ligado) throw Object.assign(new Error('sumiu'), { code: 'sumiu' }); else l.unshift(c); }
      });
    } catch (e) { gravando = false; bts.forEach(b => { b.disabled = false; }); return falhou(e); }
    gravando = false; dirty = false; E = null; destacar = c.id;
    if (novo) { F.st = 'todos'; F.q = ''; S.k = ''; }
    A.aviso('salvou');
    location.hash = '#/inicio';
    /* com a ajuda aberta, quem comemora é o cartão final dela */
    if (publicou && !guiado) festejo(c.modelo);
    const site = `./#/carro/${encodeURIComponent(c.id)}`;
    if (!novo) toast('Mudanças salvas', noSite(c) ? { href: site } : {});
    else if (status === 'preparando') toast(`${c.modelo} salvo em preparação, escondido do site`, { longo: true });
    else toast(N.ligado ? `${c.modelo} já está no site` : `${c.modelo} salvo só neste aparelho`, { href: site });
  }
  function duplicar(id) {
    const m = byId(id); if (!m) return;
    const c = JSON.parse(JSON.stringify(m)); ['criadoEm', 'vendidoEm', 'aConfirmar'].forEach(k => delete c[k]);
    const vai = () => { comeca(novoCarro(Object.assign(c, { id: '', fotos: [], frames360: [], cor: '', km: '', placa: '', destaque: false, status: 'disponivel', prep: {}, entrada: isoLocal(new Date()) }))); dirty = true; E._dup = true; location.hash = '#/carro/novo'; toast('Dados copiados. Faltam fotos, cor, km e placa.', { longo: true }); };
    if (dirty && E) return perguntaSair().then(ok => { if (ok) vai(); });
    vai();
  }

  /* ---------------- telas ---------------- */
  function route() {
    const [p, a] = location.hash.replace(/^#\/?/, '').split('/');
    if (!logado()) { E = null; dirty = false; rotaKey = 'entrar'; hashAtual = location.hash; app.innerHTML = N.ligado ? telaLogin() : telaEntrar(); document.title = 'Painel da loja | GIH Autos'; return; }
    if (!$('#tela')) moldura();
    const tela = $('#tela'); let titulo = 'Estoque';
    document.body.classList.toggle('no-form', p === 'carro' || p === 'rapido');
    if (p === 'carro' && a) {
      const id = decodeURIComponent(a), novo = id === 'novo';
      if (novo ? !(E && !E.id) : !(E && E.id === id)) { const b = novo ? novoCarro() : byId(id); if (b) comeca(JSON.parse(JSON.stringify(b))); else E = null; }
      if (E) { rotaKey = 'form'; tela.innerHTML = telaForm(); pintaFotos(); titulo = E.id ? 'Editar carro' : 'Cadastrar carro'; if (E._dup) { delete E._dup; setTimeout(() => $('#e_cor')?.focus({ preventScroll: true }), 60); } }
      else { rotaKey = 'nada'; tela.innerHTML = `<div class="empty"><h3>Carro não encontrado</h3><p class="mute">Ele pode ter sido excluído.</p><a class="btn sm" href="#/inicio" style="margin-top:16px">Voltar ao estoque</a></div>`; }
    } else if (p === 'rapido') {
      let n = Math.min(3, Math.max(1, +a || 1));
      if (!E || E.id) { comeca(novoCarro()); if (n > 1) { location.replace('#/rapido/1'); return; } }
      rotaKey = 'rapido' + n; tela.innerHTML = telaRapido(n); titulo = 'Cadastro rápido';
      if (n === 1) pintaFotos(); else previa();
    } else {
      E = null; dirty = false;
      if (p === 'preparacao') { rotaKey = 'preparacao'; tela.innerHTML = telaPreparacao(); titulo = 'Preparação'; }
      else if (p === 'procurados') { rotaKey = 'procurados'; tela.innerHTML = telaProcurados(); titulo = 'Mais procurados'; }
      else { rotaKey = 'estoque'; tela.innerHTML = telaEstoque(); pintaLista(true); }
    }
    hashAtual = location.hash; document.title = `${titulo} | Painel GIH`;
    pintaNav(); scrollTo({ top: 0, behavior: 'instant' });
    tela.classList.remove('entra'); void tela.offsetWidth; tela.classList.add('entra');
    if (rotaKey === 'estoque' && destacar === '') { const s = $('#lista .salvo'); if (s) s.scrollIntoView({ block: 'nearest', behavior: 'instant' }); }
    A.rota(rotaKey);
  }
  const perguntaSair = () => modal({ titulo: 'Sair sem salvar?', texto: 'O que você mudou neste carro vai se perder.', botoes: [{ t: 'Sair sem salvar', v: 'sim', cls: 'ghost danger' }, { t: 'Continuar aqui', v: '', cls: 'pri' }] }).then(v => v === 'sim');
  /* mesmo cadastro novo: rápido e completo dividem os dados */
  const mesmoCadastro = h => { const [p, a] = h.replace(/^#\/?/, '').split('/'); return E && (E.id ? p === 'carro' && decodeURIComponent(a || '') === E.id : p === 'rapido' || (p === 'carro' && a === 'novo')); };
  addEventListener('hashchange', async () => {
    if (location.hash === hashAtual) return;
    if (dirty && E && !mesmoCadastro(location.hash)) {
      const alvo = location.hash; history.pushState(null, '', hashAtual);
      if (await perguntaSair()) { dirty = false; E = null; location.hash = alvo; } else A.encerrar();
      return;
    }
    route();
  });
  function novoCadastro(fotos) {
    if (rotaKey === 'form' || rotaKey.startsWith('rapido')) { if (E && !E.id && !fotos) return; }
    location.hash = CEL.matches ? '#/rapido/1' : '#/carro/novo';
    if (fotos) { const t = setInterval(() => { if (E && !E.id && $('#efotos')) { clearInterval(t); receber(fotos); } }, 40); setTimeout(() => clearInterval(t), 3000); }
  }

  /* ---------------- cliques ---------------- */
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-a]'); if (!t) return;
    const a = t.dataset.a, v = t.dataset.v, id = t.dataset.id;
    switch (a) {
      case 'entrar': try { sessionStorage.setItem('gih_painel', '1'); } catch (err) { /* sem armazenamento */ } if (!location.hash || location.hash === '#/') history.replaceState(null, '', '#/inicio'); app.innerHTML = ''; route(); if (rotaKey === 'estoque') setTimeout(A.boasVindas, 500); break;
      case 'sair': if (dirty && E && !(await perguntaSair())) break; A.encerrar(); dirty = false; E = null; try { sessionStorage.removeItem('gih_painel'); } catch (err) { /* idem */ } history.replaceState(null, '', '#/'); if (N.ligado) { pronto = false; M = []; await N.sair().catch(() => {}); N.usuario = null; } route(); break;
      case 'denovo': abrir(true); break;
      case 'copiaregras': copiaRegras(t); break;
      case 'levar': levar(); break;
      case 'backup': backup(t); break;
      case 'novo': novoCadastro(); break;
      case 'ajuda': A.menu(); break;
      case 'fst': F.st = v; pintaLista(); break;
      case 'limpaf': F.st = 'todos'; F.q = ''; { const q = $('#pq'); if (q) q.value = ''; } pintaLista(); break;
      case 'ord': if (S.k === v) { if (S.d === (v === 'modelo' ? 1 : -1)) S.d = -S.d; else { S.k = ''; S.d = 1; } } else { S.k = v; S.d = v === 'modelo' ? 1 : -1; } pintaLista(); break;
      case 'preco': abrePreco(t); break;
      case 'dest': {
        const m = byId(id); if (!m) break;
        if (m.status === 'vendido') { toast('Carro vendido não entra nos destaques'); break; }
        const on = !m.destaque;
        try { await mudar(l => { const c = l.find(x => x.id === id); if (c) c.destaque = on; }); } catch (err) { falhou(err); break; }
        const dica = on ? 'Tirar dos destaques' : 'Pôr nos destaques';
        $$(`.star[data-id="${CSS.escape(id)}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.dataset.dica = dica; b.setAttribute('aria-label', dica); });
        toast(on ? `${m.modelo} é destaque: aparece primeiro no site` : `${m.modelo} saiu dos destaques`); break;
      }
      case 'dup': duplicar(id); break;
      case 'excluir': if (await excluir(id)) { if (E) { E = null; dirty = false; location.hash = '#/inicio'; } else repinta(); } break;
      case 'etapa': {
        const m = byId(id); if (!m) break; const on = !m.prep[v];
        try { await mudar(l => { const c = l.find(x => x.id === id); if (c) c.prep[v] = on; }); } catch (err) { falhou(err); break; }
        const c = byId(id), card = t.closest('.pn-prepc'), n = prepFeito(c), ok = n === PREP.length;
        t.classList.toggle('on', on); t.setAttribute('aria-pressed', String(on)); card.classList.toggle('pronto', ok);
        $('.fimp small', card).textContent = `${n} de ${PREP.length}`;
        const pb = $('[data-a=publicar]', card); if (pb) { pb.className = 'btn sm ' + (ok ? 'pri' : 'ghost'); pb.textContent = ok ? 'Publicar no site' : 'Publicar assim mesmo'; }
        A.aviso('etapa');
        if (ok) toast(c.status === 'preparando' ? `${c.modelo} pronto para publicar` : `${c.modelo} com tudo pronto`); break;
      }
      case 'publicar': mudaSituacao(id, 'disponivel'); break;
      /* cadastro */
      case 'opc': { const i = E.opcionais.findIndex(o => sem(o) === sem(v)); if (i >= 0) E.opcionais.splice(i, 1); else E.opcionais.push(v); dirty = true; t.classList.toggle('on', i < 0); t.setAttribute('aria-pressed', String(i < 0)); previa(); break; }
      case 'addopc': addOpc(); break;
      case 'est': E.status = v; if (v === 'vendido') { E.destaque = false; E.vendidoEm = E.vendidoEm || Date.now(); const s = $('[data-f=destaque]'); if (s) s.checked = false; } else delete E.vendidoEm; dirty = true; $$('.pn-st button').forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', String(b.dataset.v === v)); }); previa(); break;
      case 'prep': E.prep[v] = !E.prep[v]; dirty = true; t.classList.toggle('on', E.prep[v]); t.setAttribute('aria-pressed', String(E.prep[v])); $('#eprepn').textContent = `${prepFeito(E)} de ${PREP.length}`; break;
      case 'capa': moveFoto(+t.dataset.i, 0); break;
      case 'mvf': moveFoto(+t.dataset.i, +t.dataset.i + +t.dataset.d); break;
      case 'rmfoto': E.fotos.splice(+t.dataset.i, 1); dirty = true; pintaFotos(); break;
      case 'rap': if (recebendo) { toast('Espere as fotos terminarem'); break; } if (v === '3' && !conferir()) break; location.hash = '#/rapido/' + v; break;
      case 'salvar': salvarCarro(); break;
      case 'grava': gravar(v); break;
      case 'restaurar': {
        if (N.ligado) break;
        const r = await modal({ titulo: 'Restaurar os exemplos?', texto: 'O estoque volta aos carros de exemplo. O que foi cadastrado ou mudado neste aparelho será apagado.', botoes: [{ t: 'Cancelar', v: '', cls: 'ghost' }, { t: 'Restaurar', v: 'sim', cls: 'danger' }] });
        if (r !== 'sim') break;
        await window.GIH.restaurar(); M = await window.GIH.estoque(); F.st = 'todos'; F.q = ''; S.k = ''; route(); toast('Dados de exemplo restaurados'); break;
      }
    }
  });
  async function copiaRegras(b) {
    const t = await regras; if (!t) { regras = N.regras().catch(() => ''); return toast('Não deu para buscar as regras. Toque de novo.', { longo: true }); }
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) return toast('Este navegador não deixou copiar. Abra o painel em outro navegador.', { longo: true }); }
    b.innerHTML = I.check + 'Regras copiadas';
  }
  async function levar() {
    const l = await window.GIH.estoque();
    const v = await modal({ titulo: 'Levar os carros para o banco?', texto: `São ${l.length} carros ${temLocal ? 'salvos neste aparelho' : 'de exemplo'}. Eles passam a aparecer no site para todo mundo${l.some(exemplo) ? ', com o selo “Exemplo” até você conferir os dados' : ''}. Carro que já está no banco não muda, e nada é apagado deste aparelho.`, botoes: [{ t: 'Cancelar', v: '', cls: 'ghost' }, { t: 'Levar os carros', v: 'sim', cls: 'pri' }] });
    if (v !== 'sim' || salvando) return;
    salvando++; $$('[data-a=levar]').forEach(b => { b.disabled = true; });
    try {
      const r = await N.levar(l, (i, n, c) => toast(`Enviando ${i} de ${n}: ${c.modelo}…`, { fica: true }));
      temLocal = false; try { localStorage.setItem('ga_levado', '1'); } catch (e) { /* o botão volta a aparecer */ }
      M = await N.carregar(); route();
      toast(r.novos ? `${r.novos} ${r.novos === 1 ? 'carro levado' : 'carros levados'} para o banco${r.pulados ? `. ${r.pulados} já estavam lá` : ''}` : 'Todos já estavam no banco', { longo: true });
    } catch (e) { $$('[data-a=levar]').forEach(b => { b.disabled = false; }); falhou(e); } finally { salvando--; }
  }
  async function backup(b) {
    if (b.disabled) return; b.disabled = true;
    try {
      const r = await N.backup((i, n) => toast(`Juntando ${i} de ${n}…`, { fica: true }));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(r.arquivo)], { type: 'application/json' }));
      a.download = `backup-gih-autos-${isoLocal(new Date())}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      toast(r.faltou ? `Backup baixado, mas ${r.faltou} fotos não vieram. Tente de novo mais tarde.` : `Backup baixado com ${r.carros} ${r.carros === 1 ? 'carro' : 'carros'}. Guarde o arquivo.`, { longo: true });
    } catch (e) { toast(erroTxt(e) || 'Não deu para baixar. Tente de novo.', { longo: true }); } finally { b.disabled = false; }
  }
  function addOpc() {
    const i = $('#e_outro'); if (!i) return;
    const novos = i.value.split(',').map(s => s.trim()).filter(Boolean); if (!novos.length) { i.focus(); return; }
    novos.forEach(o => { if (!E.opcionais.some(x => sem(x) === sem(o))) E.opcionais.push(OPC.find(x => sem(x) === sem(o)) || o); });
    dirty = true; i.value = ''; $('#eopc').innerHTML = opcHTML(); previa(); i.focus();
  }

  /* ---------------- digitação ---------------- */
  /* milhar enquanto digita, sem jogar o cursor para o fim */
  function milhar(el) {
    const dir = el.value.slice(el.selectionEnd).replace(/\D/g, '').length, d = el.value.replace(/\D/g, '').slice(0, 9);
    el.value = d ? num(+d) : '';
    let p = el.value.length, n = 0; while (p > 0 && n < dir) { p--; if (/\d/.test(el.value[p])) n++; }
    try { el.setSelectionRange(p, p); } catch (e) { /* campo sem cursor */ }
    return d === '' ? '' : +d;
  }
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.c === 'q') { F.q = el.value; pintaLista(); return; }
    if (el.classList.contains('ed-in')) { milhar(el); return; }
    const k = el.dataset.f; if (!k || !E) return;
    dirty = true;
    if (k === 'conferido') { if (el.checked) delete E.aConfirmar; else E.aConfirmar = E0.aConfirmar.slice(); }
    else if (k === 'destaque') E.destaque = el.checked;
    else if (k === 'km' || k === 'preco') E[k] = milhar(el);
    else if (k === 'ano' || k === 'placa') { el.value = el.value.replace(/\D/g, ''); E[k] = k === 'ano' ? (+el.value || '') : el.value; }
    else E[k] = el.value.trim();
    if (k === 'marca') { const d = $('#lmodelos'); if (d) d.innerHTML = modelosOpt(); }
    if (k === 'estilo') autoCat = false;
    if ((k === 'modelo' || k === 'marca') && (!E.estilo || autoCat)) { const c = categoriaDe(E.marca, E.modelo); if (c || autoCat) { E.estilo = c; autoCat = !!c; const s = $('#e_estilo'); if (s) s.value = c; } }
    if (erros[k]) { delete erros[k]; const f = el.closest('.fld'); f.classList.remove('err'); $('.er', f)?.remove(); }
    previa();
  });
  document.addEventListener('change', e => {
    const el = e.target, c = el.dataset.c;
    if (c === 'fotos') { const fs = Array.from(el.files || []); el.value = ''; receber(fs); }
    if (c === 'st') { el.closest('.st').className = 'st ' + el.value; mudaSituacao(el.dataset.id, el.value); }
    if (c === 'ord') { S.k = el.value; S.d = S.k === 'modelo' ? 1 : -1; pintaLista(); }
    if (c === 'porprep' && el.value) mudaSituacao(el.value, 'preparando');
  });
  const digitando = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  document.addEventListener('keydown', e => {
    if (!logado()) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') { if (E) { e.preventDefault(); if (!$('.pn-modal')) { if (rotaKey === 'form') salvarCarro(); } } return; }
    if (e.key === 'Escape' && A.ativa) { A.encerrar(); return; }
    if (e.key === 'Enter') {
      if (e.target.id === 'e_outro') { e.preventDefault(); addOpc(); return; }
      if (e.target.matches('label[tabindex]')) { e.preventDefault(); $('input', e.target)?.click(); return; }
      if (e.target.matches('input[data-f]') && !e.target.matches('[type=checkbox]')) { e.preventDefault(); const l = $$('input[data-f]:not([type=checkbox]),select[data-f]').filter(x => x.offsetParent); const n = l[l.indexOf(e.target) + 1]; if (n) n.focus(); else e.target.blur(); return; }
    }
    if (digitando() || $('.pn-modal') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.toLowerCase() === 'n' && !E) { e.preventDefault(); novoCadastro(); }
    if (e.key === '?') { e.preventDefault(); A.menu(); }
  });

  /* ---------------- arrastar: ordem das fotos e fotos vindas do computador ---------------- */
  let pegou = -1, fundo = 0;
  const temArquivo = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
  document.addEventListener('dragstart', e => {
    const it = e.target.closest?.('.pf-item'); if (!it) return;
    pegou = +it.dataset.i; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', 'foto'); } catch (err) { /* navegador antigo */ }
    setTimeout(() => it.classList.add('indo'), 0);
  });
  document.addEventListener('dragend', () => { pegou = -1; $$('.pf-item').forEach(x => x.classList.remove('indo', 'aqui-e', 'aqui-d')); });
  const lado = (e, it) => { const r = it.getBoundingClientRect(); return e.clientX > r.left + r.width / 2; };
  document.addEventListener('dragenter', e => { if (!logado() || !temArquivo(e)) return; e.preventDefault(); fundo++; document.body.classList.add('soltando'); });
  document.addEventListener('dragleave', e => { if (!temArquivo(e)) return; if (--fundo <= 0) { fundo = 0; document.body.classList.remove('soltando'); } });
  document.addEventListener('dragover', e => {
    if (pegou >= 0) {
      const it = e.target.closest?.('.pf-item'); $$('.aqui-e,.aqui-d').forEach(x => x.classList.remove('aqui-e', 'aqui-d'));
      if (it) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (+it.dataset.i !== pegou) it.classList.add(lado(e, it) ? 'aqui-d' : 'aqui-e'); }
      return;
    }
    if (logado() && temArquivo(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }
  });
  document.addEventListener('drop', e => {
    fundo = 0; document.body.classList.remove('soltando');
    if (pegou >= 0) {
      const it = e.target.closest?.('.pf-item'); const de = pegou; pegou = -1; if (!it) return; e.preventDefault();
      let para = +it.dataset.i + (lado(e, it) ? 1 : 0); if (para > de) para--; moveFoto(de, para); return;
    }
    if (!logado() || !temArquivo(e)) return;
    e.preventDefault();
    const fs = Array.from(e.dataTransfer.files);
    if (E && $('#efotos')) receber(fs); else if (!E && fs.length) novoCadastro(fs);
  });

  document.addEventListener('submit', e => { if (e.target.id === 'login') { e.preventDefault(); entrar(e.target); } });
  addEventListener('beforeunload', e => { if ((dirty && E) || (N.ligado && salvando)) { e.preventDefault(); e.returnValue = ''; } });
  document.addEventListener('load', e => { if (e.target.tagName === 'IMG' && e.target.closest('#previa') && !B.pendente(e.target)) { e.target.classList.add('ok'); encaixa(e.target); } }, true);
  CEL.addEventListener('change', () => { if (rotaKey === 'estoque') pintaLista(); });
  /* o estoque mudou em outra aba ou, com o banco, em outro aparelho */
  async function outroMudou() {
    if (N.ligado && (!pronto || salvando)) return;
    const p = fila.then(() => N.ligado ? N.carregar() : window.GIH.estoque()); fila = p.catch(() => {});
    M = await p;
    if (!E && logado() && !$('.ed-in') && !$('.pn-modal') && rotaKey !== 'procurados') repinta();
  }
  addEventListener('storage', e => { if (e.key === 'ga_rev') outroMudou().catch(() => {}); });

  A.ligar({
    celular: () => CEL.matches, modal, rota: () => rotaKey, editando: () => !!(E && E.id),
    ir: h => { location.hash = h; },
    temPreparacao: () => M.some(m => m.status === 'preparando' || (noSite(m) && prepFeito(m) > 0 && prepFeito(m) < PREP.length)),
  });

  /* ---------------- início ---------------- */
  let temLocal = false;
  (async () => {
    app.innerHTML = telaEspera('Abrindo…');
    try {
      if (await N.ligar(() => { pronto = false; M = []; E = null; dirty = false; A.encerrar(); route(); })) {
        try { temLocal = await window.GIH.personalizado() && !localStorage.getItem('ga_levado'); } catch (e) { /* sem armazenamento */ }
        B.acompanhar(outroMudou);
        if (N.usuario) abrir(); else route();
        return;
      }
    } catch (e) { app.innerHTML = cartaoEntrar(`<h1>Sem <span class="gold">conexão</span></h1><p class="mute">Não deu para falar com o banco. Confira a internet e abra de novo.</p><button class="btn pri block" onclick="location.reload()">Abrir de novo</button>${voltaSite}`); return; }
    M = await window.GIH.estoque(); route();
  })();
})();
