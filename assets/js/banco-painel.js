/* =========================================================
   GIH AUTOS — banco online, parte que o PAINEL usa
   ---------------------------------------------------------
   Login da loja e gravação. Cada mudança grava só os campos
   mexidos, numa transação: a ficha completa (carros/<id>), o que
   o site mostra (site/vitrine) e a permissão das fotos mudam
   juntas ou não mudam. Assim dois aparelhos não se atropelam.
   A segurança de verdade está em banco/regras.txt: o Firebase
   recusa quem não é da loja, mesmo que alguém mexa neste código.
   ========================================================= */
window.NUVEM = (function () {
  'use strict';
  const B = window.BANCO, { norm } = window.GIH;
  const clone = o => JSON.parse(JSON.stringify(o));
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const erro = (cod, m) => Object.assign(new Error(m || cod), { code: cod });
  const FIREBASE = 'assets/js/vendor/firebase-13.5.1.js';
  const MAX = 900000;                 // o Firestore aceita até 1 MiB por documento
  const DIA = 864e5;
  let fb = null, atual = [], lixeira = new Map();
  const N = { ligado: false, usuario: null, vazio: false };

  /* ---------------- ligar e entrar ---------------- */
  function script(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(erro('unavailable')); document.head.append(s); }); }
  /* devolve false quando não há banco configurado: o painel segue como demonstração */
  N.ligar = async function (aoSair) {
    const cfg = await B.configFresca(); if (!cfg) return false;
    N.ligado = true;
    if (!window.GIH_FIREBASE) await script(FIREBASE);
    fb = window.GIH_FIREBASE(cfg);
    B.token = async () => fb.auth.currentUser ? fb.auth.currentUser.getIdToken() : null;
    let primeiro = true;
    await new Promise(ok => fb.onAuthStateChanged(fb.auth, u => {
      const tinha = N.usuario; N.usuario = u ? { id: u.uid, email: u.email || '' } : null;
      if (primeiro) { primeiro = false; ok(); } else if (tinha && !u) { atual = []; aoSair(); }
    }));
    return true;
  };
  N.entrar = async function (email, senha) {
    const c = await fb.signInWithEmailAndPassword(fb.auth, email, senha);
    N.usuario = { id: c.user.uid, email: c.user.email || '' };
  };
  N.sair = () => fb.signOut(fb.auth);

  /* ---------------- ler ---------------- */
  const ref = (...p) => fb.doc(fb.db, ...p);
  const viva = d => d && !d.excluidoEm;
  N.carregar = async function () {
    const v = await fb.getDoc(ref('site', 'vitrine'));
    const s = await fb.getDocs(fb.collection(fb.db, 'carros')), l = [], velhos = [];
    s.forEach(d => { const c = d.data(); if (viva(c)) l.push(norm(c)); else if (Date.now() - c.excluidoEm > DIA) velhos.push(c); });
    N.vazio = !v.exists(); B.rev = v.exists() ? v.data().rev || '' : '';
    atual = l.sort((a, b) => (a.ord || 0) - (b.ord || 0));
    velhos.forEach(c => limpa(c).catch(() => {}));
    return clone(atual);
  };
  /* carro excluído há mais de um dia sai de vez, com as fotos */
  async function limpa(c) { await apagaFotos(ids(c)); await fb.deleteDoc(ref('carros', c.id)); }

  /* ---------------- o que é público ---------------- */
  const PUBLICO = ['id', 'marca', 'modelo', 'versao', 'ano', 'km', 'preco', 'motor', 'cambio', 'combustivel', 'estilo', 'cor', 'portas', 'fotos', 'destaque', 'status', 'opcionais', 'descricao', 'frames360', 'criadoEm', 'ord', 'aConfirmar'];
  const noSite = c => !!viva(c) && (c.status === 'disponivel' || c.status === 'reservado');
  const pub = c => { const o = {}; PUBLICO.forEach(k => { if (c[k] !== undefined) o[k] = c[k]; }); return o; };
  const ids = c => ((c && c.fotos) || []).filter(f => f && f.id).map(f => f.id);

  /* ---------------- fotos ---------------- */
  const novoId = () => { const a = new Uint8Array(15); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_'); };
  const enviadas = new Map();         // se a gravação falhar no meio, tentar de novo não envia tudo outra vez
  function menor(d, max, q) {
    return new Promise((ok, no) => { const i = new Image(); i.onload = () => { const r = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * r); c.height = Math.round(i.naturalHeight * r); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', q)); }; i.onerror = () => no(erro('foto')); i.src = d; });
  }
  async function cabe(d) { for (const [m, q] of [[1280, 0.72], [1100, 0.65], [900, 0.6]]) { if (d.length <= MAX) return d; d = await menor(d, m, q); } if (d.length > MAX) throw erro('foto'); return d; }
  /* troca as fotos novas {f, t} por referências {id}, já guardadas no banco */
  async function enviaFotos(c, aviso) {
    const novas = (c.fotos || []).filter(f => (f && typeof f === 'object' && f.f) || (typeof f === 'string' && f.startsWith('data:')));
    const feitas = []; let n = 0;
    for (const f of novas) {
      if (aviso) aviso(++n, novas.length);
      const g = typeof f === 'string' ? f : f.f, chave = g.length + g.substr(g.length >> 1, 200) + g.slice(-200); let id = enviadas.get(chave);
      if (!id) {
        id = novoId(); const grande = await cabe(g), mini = f.t || (g.length < 60000 ? g : await menor(g, 560, 0.75)), meta = { carro: c.id, pub: noSite(c) };
        await Promise.all([fb.setDoc(ref('fotos', id), Object.assign({ d: grande }, meta)), fb.setDoc(ref('minis', id), Object.assign({ d: mini }, meta))]);
        B.guarda(id, 'f', grande); B.guarda(id, 't', mini); enviadas.set(chave, id);
      }
      feitas.push(chave); c.fotos[c.fotos.indexOf(f)] = { id };
    }
    return () => feitas.forEach(k => enviadas.delete(k));
  }
  async function apagaFotos(l) { for (const id of l) { await fb.deleteDoc(ref('fotos', id)); await fb.deleteDoc(ref('minis', id)); } }

  /* ---------------- gravar ---------------- */
  /* só os campos mexidos; em "prep", só as etapas mexidas */
  function campos(antes, depois) {
    const m = {}; new Set(Object.keys(antes).concat(Object.keys(depois))).forEach(k => { if (!igual(antes[k], depois[k])) m[k] = depois[k]; });
    return m;
  }
  function aplica(alvo, antes, mudou) {
    const c = Object.assign({}, alvo);
    Object.entries(mudou).forEach(([k, v]) => {
      if (v === undefined) delete c[k];
      else if (k === 'prep') { c.prep = Object.assign({}, c.prep); Object.keys(v).forEach(e => { if (v[e] !== (antes.prep || {})[e]) c.prep[e] = v[e]; }); }
      else c[k] = v;
    });
    return c;
  }
  /* transação de um carro: fn recebe a ficha do banco e devolve a nova (ou null para excluir) */
  async function grava(id, enviouPub, fn) {
    const minha = Date.now().toString(36) + novoId().slice(0, 8); let sai, viuRev;
    await fb.runTransaction(fb.db, async t => {
      const sv = await t.get(ref('site', 'vitrine')), sc = await t.get(ref('carros', id)), era = sc.exists() ? sc.data() : null;
      viuRev = sv.exists() ? sv.data().rev || '' : '';
      const novo = clone(fn(era)), agora = noSite(novo);
      t.set(ref('carros', id), novo);
      const v = sv.exists() ? clone(sv.data()) : { carros: {} }; v.carros = v.carros || {};
      if (agora) v.carros[id] = pub(novo); else delete v.carros[id];
      v.rev = minha; t.set(ref('site', 'vitrine'), v);
      if (agora !== enviouPub || (era && agora !== noSite(era))) ids(novo).forEach(f => { t.set(ref('fotos', f), { pub: agora }, { merge: true }); t.set(ref('minis', f), { pub: agora }, { merge: true }); });
      sai = { era, novo };
    });
    /* se outro aparelho mexeu antes, a versão fica velha e a próxima conferência recarrega tudo */
    if (viuRev === B.rev) B.rev = minha;
    N.vazio = false;
    try { localStorage.setItem('ga_rev', String(Date.now())); } catch (e) { /* outras abas atualizam em segundos */ }
    const ficou = ids(sai.novo), fora = ids(sai.era).filter(x => !ficou.includes(x));
    if (fora.length) apagaFotos(fora).catch(() => {});
    return sai.novo;
  }
  const troca = (id, c) => { const i = atual.findIndex(x => x.id === id); if (i >= 0) { if (c) atual[i] = norm(c); else atual.splice(i, 1); } else if (c) { atual.push(norm(c)); } atual.sort((a, b) => (a.ord || 0) - (b.ord || 0)); };

  /* fn mexe na lista, como na demonstração; aqui só vai para o banco o que mudou */
  N.mudar = async function (fn, aviso) {
    const antes = clone(atual), lista = clone(atual), r = fn(lista);
    const a = new Map(antes.map(c => [c.id, c])), b = new Map(lista.map(c => [c.id, c]));
    for (const c of lista) {
      const velho = a.get(c.id);
      if (velho && igual(velho, c)) continue;
      const soltar = await enviaFotos(c, aviso), envio = noSite(c);
      if (velho) {
        const m = campos(velho, c);
        const novo = await grava(c.id, envio, era => { if (!viva(era)) throw erro('sumiu'); return aplica(era, velho, m); });
        troca(c.id, novo);
      } else {
        if (c.ord === undefined) c.ord = Math.min(0, ...atual.map(x => x.ord || 0)) - 1;
        const base = c.id, volta = lixeira.has(c.id);
        for (let n = 2; ; n++) {
          try { const novo = await grava(c.id, envio, era => { if (era && !(volta && !viva(era))) throw erro('existe'); return c; }); troca(c.id, novo); break; }
          catch (e) { if (e.code !== 'existe' || volta || n > 50) throw e; c.id = base + '-' + n; }
        }
        lixeira.delete(c.id);
      }
      soltar();
    }
    for (const c of antes) {
      if (b.has(c.id)) continue;
      await grava(c.id, noSite(c), era => Object.assign({}, era || c, { excluidoEm: Date.now() }));
      lixeira.set(c.id, 1); troca(c.id, null);
    }
    return { r, lista: clone(atual) };
  };

  /* leva os carros salvos neste aparelho. Quem já está no banco não é mexido,
     e nada é apagado do aparelho. A vitrine só muda no fim, de uma vez. */
  N.levar = async function (lista, aviso) {
    const s = await fb.getDocs(fb.collection(fb.db, 'carros')), tem = new Map(); s.forEach(d => tem.set(d.id, d.data()));
    const vai = lista.map(norm).filter(c => !tem.has(c.id)), topo = Math.max(-1, ...[...tem.values()].map(c => c.ord || 0));
    for (let i = 0; i < vai.length; i++) {
      const c = clone(vai[i]); c.ord = topo + 1 + i; if (aviso) aviso(i + 1, vai.length, c);
      const soltar = await enviaFotos(c); await fb.setDoc(ref('carros', c.id), c); tem.set(c.id, c); soltar();
    }
    await fb.runTransaction(fb.db, async t => {
      const sv = await t.get(ref('site', 'vitrine')), v = sv.exists() ? clone(sv.data()) : { carros: {} }; v.carros = v.carros || {};
      vai.forEach(c => { const x = tem.get(c.id); if (noSite(x)) v.carros[x.id] = pub(x); });
      /* se um envio anterior parou no meio, completa a vitrine com o que já estava no banco */
      if (!sv.exists()) tem.forEach(x => { if (noSite(x)) v.carros[x.id] = pub(x); });
      v.rev = Date.now().toString(36) + novoId().slice(0, 8); t.set(ref('site', 'vitrine'), v);
    });
    try { localStorage.setItem('ga_rev', String(Date.now())); } catch (e) { /* idem */ }
    return { novos: vai.length, pulados: lista.length - vai.length };
  };

  /* ---------------- backup ---------------- */
  /* um arquivo só, com todos os carros e as fotos dentro */
  N.backup = async function (aviso) {
    const l = await N.carregar(); let faltou = 0;
    for (let i = 0; i < l.length; i++) {
      if (aviso) aviso(i + 1, l.length, l[i]);
      for (let k = 0; k < l[i].fotos.length; k++) {
        const f = l[i].fotos[k]; if (!f || !f.id) continue;
        try { l[i].fotos[k] = { f: await B.conteudo(f.id, 'f'), t: await B.conteudo(f.id, 't') }; } catch (e) { faltou++; }
      }
    }
    return { arquivo: { app: 'gih-autos', formato: 1, feitoEm: new Date().toISOString(), carros: l }, carros: l.length, faltou };
  };

  /* por que o banco recusou: faltam as regras, ou este usuário não é da loja */
  N.motivo = async function () { try { await B.vitrine(); return 'usuario'; } catch (e) { return e.code === 'permission-denied' ? 'regras' : 'rede'; } };
  N.regras = async function () { const r = await fetch(B.regras, { cache: 'no-cache' }); if (!r.ok) throw erro('unavailable'); return (await r.text()).replace('COLE_AQUI_O_CODIGO_DO_USUARIO', N.usuario.id); };
  return N;
})();
