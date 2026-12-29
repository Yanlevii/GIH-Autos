/* =========================================================
   GIH AUTOS — banco online, parte que o SITE usa (só leitura)
   ---------------------------------------------------------
   A ligação com o Firebase vem de banco/configuracao.txt. Sem
   configuração, o site e o painel seguem como demonstração.
   No banco (Firestore):
     site/vitrine  tudo o que o site mostra, num documento só
     fotos/<id>    foto grande      minis/<id>  miniatura
     carros/<id>   ficha completa, só para a loja (banco-painel.js)
   A foto do carro é uma referência {id}: a imagem é buscada
   quando chega perto da tela e fica guardada no aparelho.
   Quem pode ler e gravar está em banco/regras.txt.
   ========================================================= */
window.BANCO = (function () {
  'use strict';
  const CFG = (document.currentScript && document.currentScript.dataset.config) || 'banco/configuracao.txt';
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } },
  };
  function busca(url, op = {}, ms = 7000) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    return fetch(url, Object.assign({ signal: c.signal }, op)).finally(() => clearTimeout(t));
  }

  /* ---------------- configuração ---------------- */
  /* aceita o bloco inteiro do Firebase, colado de qualquer jeito */
  function lerTexto(t) {
    const pega = k => (new RegExp('\\b' + k + '["\'“”‘’]?\\s*[:=]\\s*["\'“”‘’]([^"\'“”‘’\\s]+)').exec(t) || [])[1] || '';
    const c = {}; ['apiKey', 'authDomain', 'projectId', 'appId'].forEach(k => { const v = pega(k); if (v) c[k] = v; });
    return c.apiKey && /^[a-z0-9-]{4,60}$/.test(c.projectId || '') ? c : null;
  }
  let cfgP = null, texto = null;
  /* nos testes, aponta para o Firebase de mentira */
  const config = () => abreCfg().then(c => c && window.GIH_EMULADOR ? Object.assign({}, c, { emulador: window.GIH_EMULADOR }) : c);
  function abreCfg() {
    if (cfgP) return cfgP;
    const guardada = ls.get('ga_cfg');
    const nova = busca(CFG, { cache: 'no-cache' }, 6000).then(r => { if (!r.ok) throw new Error('config ' + r.status); return r.text(); });
    texto = nova.catch(() => '');
    const lida = nova.then(t => { const c = lerTexto(t); ls.set('ga_cfg', c); return c; });
    /* quem já visitou não espera o arquivo; se ele mudou, vale na próxima abertura */
    cfgP = guardada && guardada.projectId ? (lida.catch(() => {}), Promise.resolve(guardada)) : lida.catch(() => null);
    return cfgP;
  }
  /* código do Google Analytics (G-XXXX), se estiver no mesmo arquivo. Vazio = não mede nada */
  const medicao = async () => { abreCfg(); return (/\bG-[A-Z0-9]{6,14}\b/.exec(await texto) || [''])[0]; };
  /* o painel sempre confere o arquivo antes de pedir o login */
  async function configFresca() {
    try { const r = await busca(CFG, { cache: 'no-cache' }, 6000); if (r.ok) { const c = lerTexto(await r.text()); ls.set('ga_cfg', c); cfgP = Promise.resolve(c); } } catch (e) { /* fica a guardada */ }
    return config();
  }

  /* ---------------- leitura ---------------- */
  const api = { token: null };        // o painel põe aqui a função que dá a chave de quem entrou
  const erro = (cod, m) => Object.assign(new Error(m || cod), { code: cod });
  async function doc(caminho, campos, ms) {
    const c = await config(); if (!c) throw erro('sem-config');
    const raiz = c.emulador ? `http://${c.emulador.banco}` : 'https://firestore.googleapis.com';
    const q = [`key=${encodeURIComponent(c.apiKey)}`].concat(campos ? [`mask.fieldPaths=${campos}`] : []).join('&');
    const chave = api.token ? await api.token() : null;
    const r = await busca(`${raiz}/v1/projects/${c.projectId}/databases/(default)/documents/${caminho}?${q}`, chave ? { headers: { Authorization: 'Bearer ' + chave } } : {}, ms);
    if (r.status === 404) return null;
    if (!r.ok) throw erro(r.status === 403 || r.status === 401 ? 'permission-denied' : r.status === 429 ? 'resource-exhausted' : 'unavailable');
    return dec({ mapValue: await r.json() });
  }
  function dec(v) {
    if ('stringValue' in v) return v.stringValue;
    if ('integerValue' in v) return +v.integerValue;
    if ('doubleValue' in v) return +v.doubleValue;
    if ('booleanValue' in v) return v.booleanValue;
    if ('timestampValue' in v) return v.timestampValue;
    if ('arrayValue' in v) return (v.arrayValue.values || []).map(dec);
    if ('mapValue' in v) { const o = {}; Object.entries(v.mapValue.fields || {}).forEach(([k, x]) => { o[k] = dec(x); }); return o; }
    return null;
  }

  /* ---------------- vitrine ---------------- */
  let rev = '';
  const emLista = v => Object.entries(v.carros || {}).filter(([k, m]) => m && m.id === k && m.modelo).map(x => x[1]).sort((a, b) => (a.ord || 0) - (b.ord || 0));
  /* null = o banco responde, mas ainda não recebeu nenhum carro */
  async function vitrine() {
    const c = await config(), v = await doc('site/vitrine');
    if (!v) { ls.set('ga_vitrine', null); return null; }
    rev = v.rev || ''; const l = emLista(v);
    ls.set('ga_vitrine', { p: c.projectId, l });
    return l;
  }
  /* para o site: o banco; se ele demorar ou falhar, a última cópia vista neste aparelho */
  async function estoque() {
    const c = await config(); if (!c) return null;
    const g = ls.get('ga_vitrine'), copia = g && g.p === c.projectId && Array.isArray(g.l) ? g.l : null;
    const p = vitrine();
    if (!copia) return p.catch(() => null);
    /* mostrou a cópia: zera a versão, para a próxima conferência buscar a atual */
    return Promise.race([p, new Promise(r => setTimeout(r, 2500, copia))]).catch(() => copia).then(l => { if (l === copia) p.then(() => { rev = ''; }, () => {}); return l; });
  }

  /* avisa quando a loja muda algo. Pergunta só o número da versão (1 leitura):
     a cada 10 s enquanto a pessoa mexe, a cada 60 s depois de 5 min parada,
     e para depois de 30 min. Aba escondida não pergunta. */
  function acompanhar(fn) {
    let mexeu = Date.now(), ult = Date.now(), indo = false;
    const ver = async () => {
      if (indo || document.hidden) return; indo = true; ult = Date.now();
      try { const v = await doc('site/vitrine', 'rev'); if (v && v.rev && v.rev !== rev) { await fn(); rev = v.rev; } } catch (e) { /* tenta na próxima */ }
      indo = false;
    };
    ['pointerdown', 'keydown', 'scroll'].forEach(t => addEventListener(t, () => { mexeu = Date.now(); }, { passive: true, capture: true }));
    setInterval(() => { const p = Date.now() - mexeu, d = Date.now() - ult; if (d >= (p < 3e5 ? 1e4 : p < 18e5 ? 6e4 : Infinity)) ver(); }, 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { mexeu = Date.now(); if (Date.now() - ult > 1500) ver(); } });
    addEventListener('online', ver);
    return ver;
  }

  /* ---------------- fotos ---------------- */
  const MARCA = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'/%3E#gih=";
  const prontas = new Map(), indo = new Map(), dados = new Map();
  let idb = null;
  function cache(modo, fn) {
    idb = idb || new Promise((ok, no) => { const r = indexedDB.open('gih-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    return idb.then(d => new Promise((ok, no) => { const t = d.transaction('f', modo), q = fn(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); })).catch(() => undefined);
  }
  function emUrl(d) {
    try {
      const [cab, b] = d.split(','), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      return URL.createObjectURL(new Blob([a], { type: /data:([^;]+)/.exec(cab)[1] }));
    } catch (e) { return d; }
  }
  /* endereço da foto agora: a imagem, se já veio, ou um vazio marcado que é trocado depois */
  const foto = (id, tipo) => prontas.get(tipo + '/' + id) || MARCA + tipo + '/' + id;
  /* conteúdo da foto (data URL): do aparelho ou do banco */
  async function conteudo(id, tipo) {
    const k = tipo + '/' + id; let d = dados.get(k) || await cache('readonly', s => s.get(k));
    if (!d) {
      const r = await doc((tipo === 'f' ? 'fotos/' : 'minis/') + encodeURIComponent(id), 'd', 20000);
      if (!r || !/^data:image\/(webp|jpeg|png);base64,/.test(r.d || '')) throw erro('sem-foto');
      d = r.d; guarda(id, tipo, d);
    }
    return d;
  }
  function guarda(id, tipo, d) {
    cache('readwrite', s => { const n = s.count(); n.onsuccess = () => { if (n.result > 400) s.clear(); s.put(d, tipo + '/' + id); }; });
  }
  function traz(id, tipo) {
    const k = tipo + '/' + id; if (prontas.has(k)) return Promise.resolve(prontas.get(k));
    if (!indo.has(k)) indo.set(k, conteudo(id, tipo).then(d => { const u = emUrl(d); prontas.set(k, u); return u; }).finally(() => indo.delete(k)));
    return indo.get(k);
  }
  const chaveDe = i => { const s = i.getAttribute('src') || ''; const p = s.lastIndexOf('#gih='); return p < 0 ? '' : s.slice(p + 5); };
  /* foto que ainda não chegou: quem marca "carregada" deve esperar */
  const pendente = i => !!(i && i.getAttribute && chaveDe(i));
  function poe(i) {
    const k = chaveDe(i); if (!k) return; const [tipo, id] = k.split('/');
    traz(id, tipo).then(u => { if (chaveDe(i) === k) i.src = u; }, () => { if (chaveDe(i) === k) i.classList.add('ok', 'err'); });
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); poe(e.target); } }), { rootMargin: '300px' }) : null;
  const viu = i => { if (!pendente(i)) return; if (!io || i.closest('.gal-main')) poe(i); else io.observe(i); };
  new MutationObserver(ms => ms.forEach(m => {
    if (m.type === 'attributes') { if (m.target.tagName === 'IMG') viu(m.target); return; }
    m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') viu(n); else n.querySelectorAll('img').forEach(viu); });
  })).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

  Object.defineProperty(api, 'rev', { get: () => rev, set: v => { rev = v; } });
  return Object.assign(api, { config, configFresca, medicao, lerTexto, regras: CFG.replace(/[^/]*$/, 'regras.txt'), vitrine, estoque, acompanhar, foto, conteudo, guarda, traz, pendente });
})();
