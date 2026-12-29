/* =========================================================
   GIH AUTOS — armazenamento do estoque
   ---------------------------------------------------------
   Com o banco ligado (banco/configuracao.txt), o site lê de lá
   (banco.js) e o painel grava lá (banco-painel.js).
   Sem banco é a demonstração: o que a loja muda no painel fica
   salvo NESTE aparelho (IndexedDB). O site lê daqui primeiro;
   se não houver nada salvo, usa o estoque de assets/js/data.js.
   ========================================================= */
(function () {
  'use strict';
  const DB = 'gih-autos', ST = 'kv', VER = 1;
  let dbp = null;

  function db() {
    if (dbp) return dbp;
    dbp = new Promise((ok, err) => {
      if (!('indexedDB' in window)) return err(new Error('sem IndexedDB'));
      const r = indexedDB.open(DB, VER);
      r.onupgradeneeded = () => r.result.createObjectStore(ST);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => err(r.error);
    });
    return dbp;
  }
  function tx(mode, fn) {
    return db().then(d => new Promise((ok, err) => {
      const t = d.transaction(ST, mode), s = t.objectStore(ST);
      const req = fn(s);
      t.oncomplete = () => ok(req && req.result);
      t.onerror = () => err(t.error);
      t.onabort = () => err(t.error);
    }));
  }
  const get = k => tx('readonly', s => s.get(k)).catch(() => undefined);
  const set = (k, v) => tx('readwrite', s => s.put(v, k));
  const del = k => tx('readwrite', s => s.delete(k));

  const clone = o => JSON.parse(JSON.stringify(o));

  /* métricas simples (visitas e cliques no WhatsApp), por aparelho */
  const MK = 'ga_metricas';
  function metricas() { try { return JSON.parse(localStorage.getItem(MK)) || {}; } catch (e) { return {}; } }
  function track(id, tipo) {
    try {
      const m = metricas(); m[id] = m[id] || { v: 0, w: 0 };
      m[id][tipo === 'wa' ? 'w' : 'v']++;
      localStorage.setItem(MK, JSON.stringify(m));
    } catch (e) { /* sem armazenamento */ }
  }

  /* data local em AAAA-MM-DD (toISOString usa o horário de Londres e troca o dia à noite) */
  const isoLocal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const diasAtras = n => { const d = new Date(); d.setDate(d.getDate() - n); return isoLocal(d); };

  /* completa e corrige o que faltar no carro, sem apagar nada do que já estava salvo.
     Serve para o que foi cadastrado em versões anteriores do painel. */
  const TXT = ['marca', 'modelo', 'versao', 'motor', 'cambio', 'combustivel', 'estilo', 'cor', 'placa', 'descricao', 'entrada'];
  const NUM = ['ano', 'km', 'preco'];
  function norm(m) {
    const o = Object.assign({}, m);
    TXT.forEach(k => { o[k] = o[k] == null ? '' : String(o[k]).trim(); });
    NUM.forEach(k => { o[k] = +o[k] || 0; });
    ['fotos', 'opcionais', 'frames360'].forEach(k => { if (!Array.isArray(o[k])) o[k] = []; });
    if (!o.prep || typeof o.prep !== 'object') o.prep = {};
    if (o.placa === '—' || o.placa === '-') o.placa = '';
    if (!o.status) o.status = 'disponivel';
    if (!o.entrada) {
      const ex = window.ESTOQUE.find(x => x.id === o.id), n = o.diasPatio != null ? o.diasPatio : ex && ex.diasPatio;
      if (n != null) o.entrada = diasAtras(n);
    }
    delete o.diasPatio;
    return o;
  }

  /* versão dos dados salvos: 2 = capa do Duster trocada pela foto de lado (só uma vez)
     3 = os carros de exemplo salvos antes ganham o selo de "a confirmar" */
  const VERSAO = 3;
  function migrar(lista, de) {
    lista.forEach(m => { const ex = window.ESTOQUE.find(x => x.id === m.id); if (ex && ex.aConfirmar && !m.aConfirmar) m.aConfirmar = ex.aConfirmar.slice(); });
    if (de >= 2) return lista;
    const d = lista.find(m => m.id === 'renault-duster');
    if (d && Array.isArray(d.fotos) && d.fotos.join() === 'renault-duster.jpg,renault-duster-b.jpg') d.fotos = d.fotos.slice().reverse();
    return lista;
  }

  const padrao = () => clone(window.ESTOQUE).map(norm);
  window.GIH = {
    isoLocal, norm,
    /** o que o site mostra. Banco fora do ar: a última cópia vista aqui, ou o padrão do data.js */
    async site(agora) {
      if (!(await window.BANCO.config())) return this.estoque();
      const l = await (agora ? window.BANCO.vitrine() : window.BANCO.estoque());
      return l ? l.map(norm) : padrao();
    },
    /** estoque deste aparelho: o salvo aqui, ou o padrão do data.js */
    async estoque() {
      const salvo = await get('estoque');
      if (!Array.isArray(salvo)) return padrao();
      const v = (await get('versao')) || 1;
      return (v >= VERSAO ? salvo : migrar(salvo, v)).map(norm);
    },
    async salvar(lista) { await set('estoque', lista); await set('versao', VERSAO); try { localStorage.setItem('ga_rev', String(Date.now())); } catch (e) {} },
    async restaurar() { await del('estoque'); try { localStorage.removeItem(MK); localStorage.setItem('ga_rev', String(Date.now())); } catch (e) {} },
    async personalizado() { return Array.isArray(await get('estoque')); },
    metricas, track,
  };
})();
