/* =========================================================
   GIH AUTOS — contagem de visitas (Google Analytics)
   ---------------------------------------------------------
   Desligada até existir um código G-XXXX em
   banco/configuracao.txt: sem ele nada é baixado nem enviado, e
   nenhum aviso aparece. Com ele, a pessoa escolhe antes; só
   conta quem aceita (o Google usa cookies).
   O que vai: páginas abertas (e de qual carro) e os toques no
   WhatsApp. O que a pessoa escreve no site NÃO vai.
   No Google Analytics, em Eventos:
     page_view          quantos entram
     chamar_whatsapp    quantos chamam (origem, carro)
     agendar_test_drive quantos pedem visita ou test-drive
   ========================================================= */
window.MEDICAO = (function () {
  'use strict';
  const K = 'ga_medir';
  const escolha = () => { try { return localStorage.getItem(K) || ''; } catch (e) { return ''; } };
  const guarda = v => { try { localStorage.setItem(K, v); } catch (e) { /* pergunta de novo na próxima */ } };
  const RAIZ = document.documentElement;
  let ID = '', ligada = false, ult = '';
  function gtag() { window.dataLayer.push(arguments); }

  const carro = () => { const m = /^#\/carro\/([^/]+)/.exec(location.hash); return m ? decodeURIComponent(m[1]) : !location.hash && RAIZ.dataset.carro || ''; };
  function evento(nome, dados) { if (ligada) gtag('event', nome, Object.assign({ carro: carro() || undefined }, dados)); }
  /* uma visita por tela: início ou cada carro. As seções da página inicial não contam de novo */
  function pagina() {
    if (!ligada) return;
    const c = carro(), url = new URL(c ? `carro/${encodeURIComponent(c)}/` : './', document.baseURI).href;
    if (url === ult) return; ult = url;
    gtag('event', 'page_view', { page_location: url, page_title: document.title, carro: c || undefined });
  }
  function liga() {
    if (ligada || !ID) return; ligada = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    gtag('js', new Date());
    gtag('config', ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s);
    pagina();
  }
  function desliga() { ligada = false; ult = ''; if (ID) window['ga-disable-' + ID] = true; }

  function pergunta() {
    if (document.getElementById('medir')) return;
    const d = document.createElement('div'); d.id = 'medir'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Contagem de visitas');
    d.innerHTML = '<p><b>Podemos contar sua visita?</b> Usamos cookies do Google Analytics só para saber quantas pessoas entram no site e quantas chamam no WhatsApp.</p><div><button class="btn sm" data-m="nao">Recusar</button><button class="btn sm pri" data-m="sim">Aceitar</button></div>';
    d.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; guarda(b.dataset.m); if (b.dataset.m === 'sim') liga(); else desliga(); d.remove(); RAIZ.classList.remove('perg'); });
    document.body.append(d); RAIZ.classList.add('perg');
  }

  /* de onde veio o toque no WhatsApp */
  function origem(a) {
    if (a.id === 'agwa' || a.closest('#agok')) return 'test-drive';
    if (a.id === 'simwa') return 'simulador';
    if (a.matches('.wa-float')) return 'botao flutuante';
    if (a.closest('.hdr,.mnav')) return 'topo';
    if (a.closest('.ftr,.final')) return 'rodape';
    if (a.closest('.hero')) return 'abertura';
    if (a.closest('.side,.gal,.buybar')) return 'pagina do carro';
    const s = a.closest('[id]'); return s && s.id !== 'app' ? s.id : 'outro';
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="https://wa.me/"]');
    if (a) { const o = origem(a); evento('chamar_whatsapp', { origem: o }); if (a.id === 'agwa') evento('agendar_test_drive', {}); }
    if (e.target.closest('[data-a=medir]')) pergunta();
  }, true);

  window.BANCO.medicao().then(id => {
    if (!id) return; ID = id; RAIZ.classList.add('mede');
    if (escolha() === 'sim') liga(); else if (!escolha()) setTimeout(pergunta, 1500);
  });
  return { pagina, evento };
})();
