/* =========================================================
   GIH AUTOS — armazenamento do estoque
   ---------------------------------------------------------
   Versão de demonstração: o que a loja muda no painel fica
   salvo NESTE aparelho (IndexedDB). O site lê daqui primeiro;
   se não houver nada salvo, usa o estoque de assets/js/data.js.
   Na versão online, estas mesmas funções passam a falar com o
   banco de dados, e o resto do site continua igual.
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

  window.GIH = {
    /** estoque atual: o salvo no aparelho, ou o padrão do data.js */
    async estoque() {
      const salvo = await get('estoque');
      return Array.isArray(salvo) ? salvo : clone(window.ESTOQUE);
    },
    async salvar(lista) { await set('estoque', lista); try { localStorage.setItem('ga_rev', String(Date.now())); } catch (e) {} },
    async restaurar() { await del('estoque'); try { localStorage.removeItem(MK); localStorage.setItem('ga_rev', String(Date.now())); } catch (e) {} },
    async personalizado() { return Array.isArray(await get('estoque')); },
    metricas, track,
  };
})();
