/* =========================================================
   GIH AUTOS — páginas próprias de cada carro, sitemap e texto sem JS
   ---------------------------------------------------------
   Rode na pasta do site, depois de mexer em assets/js/data.js:
     node ferramentas/gerar-paginas.mjs
     (--base https://outro.endereco/  para gerar com outro endereço)
   O que faz:
     index.html          refaz os trechos entre <!--seo--> e <!--texto-->
     carro/<id>/         o mesmo site, abrindo direto no carro, com
                         título, descrição e foto próprios no WhatsApp
     sitemap.xml, robots.txt
   Enquanto houver carro com "aConfirmar", as páginas pedem ao
   Google para não listar (noindex) e não levam preço no código.
   Carro cadastrado só pelo painel não ganha página aqui: o link
   dele funciona, com a imagem geral da loja.
   ========================================================= */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const le = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const grava = (f, t) => { const p = path.join(RAIZ, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); };

const w = {}; vm.runInNewContext(le('assets/js/data.js'), { window: w });
const L = w.LOJA, i = process.argv.indexOf('--base'), BASE = (i > 0 ? process.argv[i + 1] : L.site).replace(/\/*$/, '/');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = n => (+n || 0).toLocaleString('pt-BR'), brl = n => 'R$ ' + num(n);
const json = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const wa = m => `https://wa.me/${L.whatsapp}?text=${encodeURIComponent(m)}`;
const carros = w.ESTOQUE.filter(c => c.status === 'disponivel' || c.status === 'reservado');
const pend = c => c.aConfirmar || [], falso = c => pend(c).includes('preco') || pend(c).includes('carro');
const nome = c => [c.marca, c.modelo, c.versao, pend(c).includes('ano') ? '' : c.ano].filter(Boolean).join(' ');   // ano sem confirmação fica de fora
const montagem = carros.some(c => pend(c).length);
const foto = f => 'assets/img/carros/' + f.replace(/\.(jpe?g|png)$/i, '.webp');
const og = c => fs.existsSync(path.join(RAIZ, `assets/img/og/${c.id}.jpg`)) ? `assets/img/og/${c.id}.jpg` : 'assets/img/og-gih-autos.jpg';
const [rua, resto = ''] = L.endereco.split(' — '), [bairro, cidade] = resto.split(', ');

const DIAS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], hh = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round(h % 1 * 60)).padStart(2, '0');
const loja = {
  '@context': 'https://schema.org', '@type': 'AutoDealer', '@id': BASE + '#loja', name: L.nome, url: BASE,
  logo: BASE + 'assets/img/icons/logo-512.png', image: BASE + 'assets/img/og-gih-autos.jpg', telephone: '+' + L.whatsapp,
  address: { '@type': 'PostalAddress', streetAddress: rua + (bairro ? ', ' + bairro : ''), addressLocality: cidade || 'Fortaleza', addressRegion: 'CE', addressCountry: 'BR' },
  sameAs: [L.instagram],
  /* horário e CNPJ só entram depois de confirmados */
  ...(L.horarioConfirmado ? { openingHoursSpecification: Object.entries(L.expediente).map(([d, [a, f]]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DIAS[d], opens: hh(a), closes: hh(f) })) } : {}),
  ...(L.cnpj ? { taxID: L.cnpj } : {}),
};
const ficha = c => pend(c).length ? null : {
  '@context': 'https://schema.org', '@type': 'Car', name: nome(c), brand: { '@type': 'Brand', name: c.marca }, model: c.modelo, vehicleModelDate: String(c.ano),
  mileageFromOdometer: { '@type': 'QuantitativeValue', value: c.km, unitCode: 'KMT' }, color: c.cor || undefined, vehicleTransmission: c.cambio || undefined, fuelType: c.combustivel || undefined,
  image: c.fotos.map(f => BASE + foto(f)), description: c.descricao || undefined, itemCondition: 'https://schema.org/UsedCondition', url: `${BASE}carro/${c.id}/`,
  offers: { '@type': 'Offer', price: c.preco, priceCurrency: 'BRL', availability: c.status === 'reservado' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock', url: `${BASE}carro/${c.id}/`, seller: { '@id': BASE + '#loja' } },
};

function cabeca({ titulo, social, desc, url, img, alt, tipo, noindex, dados }) {
  return `<!--seo-->
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<!-- há dado que a loja ainda não confirmou: o Google não lista a página -->\n<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${url}">
<meta property="og:type" content="${tipo}">
<meta property="og:site_name" content="${esc(L.nome)}">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(social || titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE + img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">
${dados.filter(Boolean).map(json).join('\n')}
<!--/seo-->`;
}
const linha = c => `${esc(nome(c))}${falso(c) ? ' (anúncio de exemplo)' : ': ' + brl(c.preco)}`;
const contato = `<h2>Loja</h2><p>${esc(L.endereco)}</p><p>${L.horarioConfirmado ? L.horario.map(([d, h]) => `${esc(d)}: ${esc(h)}`).join('. ') : 'Confirme o horário pelo WhatsApp antes de vir'}.</p><p><a href="${wa('Olá, GIH Autos! Vim pelo site.')}">Chamar no WhatsApp ${esc(L.telefones[0])}</a></p>${L.cnpj ? `<p>CNPJ ${esc(L.cnpj)}</p>` : ''}`;
const textoInicio = `<main class="wrap sem-js"><span class="kick">Loja de carros em Fortaleza</span><h1>${esc(L.nome)}</h1><p>Venda, compra e troca de carros em Fortaleza, com financiamento e parcelamento no cartão.</p>
<h2>Carros</h2>${montagem ? '<p>Vitrine de demonstração: os carros de exemplo ainda não foram confirmados pela loja.</p>' : ''}<ul>${carros.map(c => `<li><a href="carro/${c.id}/">${linha(c)}</a></li>`).join('')}</ul>
<h2>Dúvidas</h2>${w.FAQ.map(([q, a]) => `<p><b>${esc(q)}</b> ${esc(a)}</p>`).join('')}
${contato}</main>`;
const textoCarro = c => `<main class="wrap sem-js"><p><a href="./">Todos os carros</a></p><h1>${esc(c.marca)} ${esc(c.modelo)}</h1>
${c.fotos[0] ? `<img src="${foto(c.fotos[0])}" alt="${esc(nome(c))}" width="800" height="600">` : ''}<p><b>${linha(c)}</b></p>
${falso(c) ? '<p>Preço, ano, km e ficha ainda não foram confirmados pela loja.</p>' : `<ul>${[['Ano', c.ano, 'ano'], ['Km', num(c.km), 'km']].filter(x => !pend(c).includes(x[2])).map(([k, v]) => `<li>${k}: ${esc(v)}</li>`).join('')}${pend(c).length ? '<li>Os outros dados ainda vão ser confirmados pela loja.</li>' : `<li>Câmbio: ${esc(c.cambio)}</li><li>Combustível: ${esc(c.combustivel)}</li><li>Cor: ${esc(c.cor)}</li>`}</ul>${pend(c).length ? '' : `<p>${esc(c.descricao)}</p>`}`}
<p><a href="${wa(`Olá! Tenho interesse no ${nome(c)} que vi no site. Ainda está disponível?`)}">Tenho interesse: chamar no WhatsApp</a></p>
${contato}</main>`;

/* troca o que está entre duas marcas */
function entre(h, a, b, novo) { const x = h.indexOf(a), y = h.indexOf(b); if (x < 0 || y < x) throw new Error('marca ' + a + ' não achada em index.html'); return h.slice(0, x) + novo + h.slice(y + b.length); }
const poeTexto = (h, t) => entre(h, '<!--texto-->', '<!--/texto-->', `<!--texto-->${t}<!--/texto-->`);

let modelo = le('index.html');
const paginas = carros.map(c => c.id).join(' ');
modelo = modelo.replace(/<html lang="pt-BR"[^>]*>/, `<html lang="pt-BR" data-paginas="${paginas}">`);
const inicio = poeTexto(entre(modelo, '<!--seo-->', '<!--/seo-->', cabeca({
  titulo: 'GIH Autos | Loja de Carros em Fortaleza', desc: 'Compra, venda e troca de carros em Fortaleza. Veja o estoque, simule a parcela e agende seu test-drive pelo WhatsApp. GIH Autos.',
  url: BASE, img: 'assets/img/og-gih-autos.jpg', alt: 'GIH Autos, loja de carros em Fortaleza', tipo: 'website', noindex: montagem, dados: [loja],
})), textoInicio);
grava('index.html', inicio);

for (const c of carros) {
  const n = nome(c);
  let h = entre(modelo, '<!--seo-->', '<!--/seo-->', cabeca({
    titulo: `${n} | GIH Autos`, social: n, desc: falso(c) ? 'Anúncio de exemplo da vitrine da GIH Autos, em Fortaleza.' : `${n} na GIH Autos, em Fortaleza. Veja as fotos, simule a parcela e agende o test-drive pelo WhatsApp.`,
    url: `${BASE}carro/${c.id}/`, img: og(c), alt: c.fotos.length ? `${c.marca} ${c.modelo}` : 'GIH Autos', tipo: 'article', noindex: pend(c).length > 0, dados: [ficha(c)],
  }));
  h = poeTexto(h, textoCarro(c)).replace('data-paginas=', `data-carro="${c.id}" data-paginas=`)
    .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../../">')
    .replace(/<link rel="preload" as="image"[^>]*>/, c.fotos[0] ? `<link rel="preload" as="image" href="${foto(c.fotos[0])}" fetchpriority="high">` : '');
  grava(`carro/${c.id}/index.html`, h);
}
/* no mapa entra só o que o Google pode listar */
const mapa = [...(montagem ? [] : ['']), ...carros.filter(c => !pend(c).length).map(c => `carro/${c.id}/`)];
grava('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<!-- só entram páginas sem dado a confirmar -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${mapa.map(u => `  <url><loc>${BASE + u}</loc></url>\n`).join('')}</urlset>
`);
grava('robots.txt', `# Vale quando o site tiver domínio próprio: o Google só lê este arquivo na raiz do domínio.\nUser-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(`${carros.length} páginas de carro, ${mapa.length} no mapa, ${montagem ? 'fora do Google até a loja confirmar os dados' : 'liberado para o Google'}. Base: ${BASE}`);
const velhas = fs.readdirSync(path.join(RAIZ, 'carro')).filter(d => !carros.some(c => c.id === d)); if (velhas.length) console.log('Páginas de carros que saíram (apague a pasta):', velhas.join(', '));
