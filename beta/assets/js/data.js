/* =========================================================
   GIH AUTOS — dados da loja e do estoque
   ---------------------------------------------------------
   ATENÇÃO: ESTOQUE DE DEMONSTRAÇÃO. NÃO DIVULGAR.
   Todo carro com a linha "aConfirmar" tem dado que a loja ainda
   NÃO confirmou. Situação em 29/12/2026:
     preço confirmado no Instagram   BYD Song, Fox 2011 e HB20 2019
     tudo de exemplo (preço, ano,    Duster, Versa, Kwid, Mobi,
     km e ficha inventados)          Onix e Toro
   Enquanto a linha "aConfirmar" existir, o site mostra o selo
   "Exemplo" ou "Dados a confirmar" e pede ao Google para não
   listar a página. Quando a loja validar o carro, corrija os
   dados e APAGUE a linha "aConfirmar" dele.
     carro   o carro existe e está à venda
     preco, ano, km   o número é real
   Depois de mexer aqui: node ferramentas/gerar-paginas.mjs
   (refaz as páginas de cada carro, o sitemap e o texto sem JS).

   Fotos: assets/img/carros/<nome>.webp  +  <nome>-t.webp (miniatura)
   (pode escrever o nome com .jpg: o site procura o .webp igual)
   status: 'disponivel' | 'reservado' | 'vendido' | 'preparando' (escondido do site)
   diasPatio: há quantos dias o carro está na loja (demonstração).
   Pelo painel (painel.html) a loja cadastra e edita sem mexer aqui.
   ========================================================= */

window.LOJA = {
  nome: 'GIH Autos',
  site: 'https://yanlevii.github.io/GIH-Autos/',   // endereço do site; troque quando houver domínio próprio
  slogan: 'Seu próximo veículo está aqui',
  cidade: 'Fortaleza — CE',
  whatsapp: '5585999390312',              // (85) 99939-0312
  telefones: ['(85) 99939-0312', '(85) 99171-4452'],
  instagram: 'https://www.instagram.com/gihautosoficial/',
  instagramUser: '@gihautosoficial',
  seguidores: 1853,
  linktree: 'https://lnk.bio/GiHAutos',
  fotoHero: 'loja-patio-2.jpg',          // foto de fundo da abertura
  endereco: 'Av. Comodoro Estácio Brígido, 2780 — Eng. Luciano Cavalcante, Fortaleza',
  mapsQuery: 'Av. Comodoro Estácio Brígido, 2780, Fortaleza CE',
  /* PENDENTE: a loja ainda não confirmou o horário. Enquanto for false, o site
     avisa "confirme pelo WhatsApp" e não diz "Aberto agora". Ao confirmar, ajuste
     as duas listas abaixo juntas e troque para true. A hora é sempre a de Fortaleza. */
  horarioConfirmado: false,
  fuso: 'America/Fortaleza',
  expediente: { 1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [8, 13] },   // 0 = domingo … 6 = sábado
  horario: [
    ['Segunda a sexta', '08h às 18h'],
    ['Sábado', '08h às 13h'],
    ['Domingo', 'Fechado'],
  ],
  /* PENDENTE: a condição real, com prazo e o que cobre. Vazio, o site não promete nada. */
  garantia: '',
  /* PENDENTE: só aparece no rodapé quando for preenchido. Ex.: '00.000.000/0001-00' */
  cnpj: '',
  financiamento: { maxParcelas: 60, taxaMes: 1.79, entrada: 30 },   // PENDENTE: taxa de referência. entrada em %, usada na parcela do anúncio
  cartao: { maxParcelas: 18, taxaMes: 2.49 },          // PENDENTE: taxa de referência
};

/* estilo: hatch | sedan | suv | picape */
window.ESTOQUE = [
  {
    aConfirmar: ['ano', 'km'],   // preço confirmado no Instagram
    id: 'byd-song-plus', marca: 'BYD', modelo: 'Song Plus', versao: 'GS DM Híbrido',
    ano: 2025, km: 8000, preco: 219900, motor: '1.5 Híbrido', cambio: 'Automático', combustivel: 'Híbrido plug-in',
    estilo: 'suv', cor: 'Branco', portas: 4, placa: '',
    fotos: ['byd-song.jpg'], destaque: true, status: 'disponivel',
    opcionais: ['Teto solar panorâmico', 'Central multimídia giratória', 'Câmera 360°', 'Bancos em couro', 'Piloto automático adaptativo', 'Carregador por indução'],
    descricao: 'Economia na rotina, conforto, segurança e resposta imediata. Híbrido plug-in que roda no elétrico na cidade e tem autonomia de sobra na estrada.',
    frames360: [], diasPatio: 6,
  },
  {
    aConfirmar: ['carro', 'preco', 'ano', 'km'],   // DEMONSTRAÇÃO: nada confirmado
    id: 'renault-duster', marca: 'Renault', modelo: 'Duster', versao: 'Intense 1.6 CVT',
    ano: 2022, km: 41000, preco: 98900, motor: '1.6 16V', cambio: 'Automático CVT', combustivel: 'Flex',
    estilo: 'suv', cor: 'Branco', portas: 4, placa: '',
    fotos: ['renault-duster-b.jpg', 'renault-duster.jpg'], destaque: true, status: 'disponivel',
    opcionais: ['Central multimídia', 'Câmera de ré', 'Rodas de liga leve', 'Ar-condicionado', 'Direção elétrica'],
    descricao: 'SUV espaçoso e valente, ótimo para a família e para pegar estrada.',
    frames360: [], diasPatio: 12,
  },
  {
    aConfirmar: ['km'],   // preço confirmado no Instagram
    id: 'hyundai-hb20-2019', marca: 'Hyundai', modelo: 'HB20', versao: '1.0 Comfort',
    ano: 2019, km: 68000, preco: 51900, motor: '1.0 12V', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Branco', portas: 4, placa: '',
    fotos: ['hyundai-hb20.jpg'], destaque: true, status: 'disponivel',
    opcionais: ['Ar-condicionado', 'Direção hidráulica', 'Vidros e travas elétricas'],
    descricao: 'Economia, conforto e estilo em um só carro. Compacto e versátil para o dia a dia.',
    frames360: [], diasPatio: 19,
  },
  {
    aConfirmar: ['carro', 'preco', 'ano', 'km'],   // DEMONSTRAÇÃO: nada confirmado
    id: 'nissan-versa', marca: 'Nissan', modelo: 'Versa', versao: 'Advance CVT',
    ano: 2021, km: 39000, preco: 94900, motor: '1.6 16V', cambio: 'Automático CVT', combustivel: 'Flex',
    estilo: 'sedan', cor: 'Azul', portas: 4, placa: '',
    fotos: ['nissan-versa.jpg'], destaque: true, status: 'disponivel',
    opcionais: ['Central multimídia', 'Câmera de ré', 'Alerta de ponto cego', 'Frenagem autônoma'],
    descricao: 'Sedã com porta-malas grande, câmbio automático e itens de segurança de carro maior.',
    frames360: [], diasPatio: 27,
  },
  {
    aConfirmar: ['carro', 'preco', 'ano', 'km'],   // DEMONSTRAÇÃO: nada confirmado
    id: 'renault-kwid', marca: 'Renault', modelo: 'Kwid', versao: 'Zen 1.0',
    ano: 2023, km: 22000, preco: 54900, motor: '1.0 12V', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Branco', portas: 4, placa: '',
    fotos: ['renault-kwid.jpg'], destaque: false, status: 'disponivel',
    opcionais: ['Ar-condicionado', 'Direção elétrica', '4 airbags'],
    descricao: 'Um dos carros mais econômicos do Brasil. Ideal para o primeiro carro ou para rodar todo dia.',
    frames360: [], diasPatio: 34,
  },
  {
    aConfirmar: ['carro', 'preco', 'ano', 'km'],   // DEMONSTRAÇÃO: nada confirmado
    id: 'fiat-mobi', marca: 'Fiat', modelo: 'Mobi', versao: 'Like 1.0',
    ano: 2022, km: 35000, preco: 49900, motor: '1.0 Fire', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Branco', portas: 4, placa: '',
    fotos: ['fiat-mobi.jpg'], destaque: false, status: 'disponivel',
    opcionais: ['Ar-condicionado', 'Direção hidráulica', 'Vidros elétricos'],
    descricao: 'Compacto, fácil de estacionar e barato de manter.',
    frames360: [], diasPatio: 41,
  },
  {
    aConfirmar: ['carro', 'preco', 'ano', 'km'],   // DEMONSTRAÇÃO: nada confirmado
    id: 'chevrolet-onix', marca: 'Chevrolet', modelo: 'Onix', versao: 'LT 1.0',
    ano: 2019, km: 72000, preco: 52900, motor: '1.0 8V', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Prata', portas: 4, placa: '',
    fotos: ['chevrolet-onix.jpg'], destaque: false, status: 'disponivel',
    opcionais: ['Central MyLink', 'Ar-condicionado', 'Direção elétrica'],
    descricao: 'O hatch mais vendido do Brasil por anos. Manutenção fácil e boa revenda.',
    frames360: [], diasPatio: 48,
  },
  {
    aConfirmar: ['km'],   // preço confirmado no Instagram
    id: 'vw-fox-2011', marca: 'Volkswagen', modelo: 'Fox', versao: 'Trend 1.0',
    ano: 2011, km: 128000, preco: 31900, motor: '1.0 8V', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Cinza', portas: 4, placa: '',
    fotos: ['vw-fox.jpg'], destaque: false, status: 'disponivel',
    opcionais: ['Ar-condicionado', 'Direção hidráulica'],
    descricao: 'Um carro hatch ideal para você e sua família: econômico, confortável e com design moderno.',
    frames360: [], diasPatio: 72,
  },
  {
    aConfirmar: ['carro', 'preco', 'ano', 'km'],   // DEMONSTRAÇÃO: nada confirmado
    id: 'fiat-toro', marca: 'Fiat', modelo: 'Toro', versao: 'Freedom 1.3 Turbo',
    ano: 2022, km: 48000, preco: 124900, motor: '1.3 Turbo', cambio: 'Automático', combustivel: 'Flex',
    estilo: 'picape', cor: 'Prata', portas: 4, placa: '',
    fotos: [], destaque: false, status: 'disponivel',
    opcionais: ['Central multimídia', 'Rodas de liga leve', 'Câmera de ré', 'Capota marítima'],
    descricao: 'Picape com conforto de SUV. Serve para o trabalho e para a família.',
    frames360: [], diasPatio: 9,
    prep: { lavagem: true, polimento: true, mecanica: true, documentos: true },   // falta a foto do anúncio
  },
];

window.ESTILOS = {
  hatch:  { nome: 'Hatch',  desc: 'Compacto e econômico' },
  sedan:  { nome: 'Sedã',   desc: 'Porta-malas grande' },
  suv:    { nome: 'SUV',    desc: 'Altura e espaço' },
  picape: { nome: 'Picape', desc: 'Trabalho e aventura' },
};

window.FAIXAS = [
  { id: 'ate50',   nome: 'Até R$ 50 mil',       min: 0,      max: 50000 },
  { id: '50a80',   nome: 'R$ 50 a 80 mil',      min: 50000,  max: 80000 },
  { id: '80a130',  nome: 'R$ 80 a 130 mil',     min: 80000,  max: 130000 },
  { id: 'acima130',nome: 'Acima de R$ 130 mil', min: 130000, max: Infinity },
];

window.PERFIS = [
  { id: 'primeiro', nome: 'Meu primeiro carro', icone: 'key',   filtro: m => m.preco <= 55000 },
  { id: 'familia',  nome: 'Para a família',     icone: 'users', filtro: m => ['suv', 'sedan'].includes(m.estilo) },
  { id: 'diadia',   nome: 'Rodar todo dia',     icone: 'road',  filtro: m => m.estilo === 'hatch' && m.motor.startsWith('1.0') },
  { id: 'trabalho', nome: 'Trabalho e carga',   icone: 'box',   filtro: m => m.estilo === 'picape' },
];

window.FAQ = [
  ['Vocês financiam?', 'Sim. Financiamos com análise de crédito pelos bancos parceiros. A simulação do site é uma estimativa; a taxa final depende da aprovação.'],
  ['Posso parcelar no cartão?', 'Sim, no cartão de crédito. Também dá para combinar cartão, entrada à vista e financiamento.'],
  ['Vocês pegam meu carro na troca?', 'Pegamos. Mande os dados pelo formulário de troca e a avaliação final é feita com o carro aqui na loja.'],
  ['Os carros têm garantia?', window.LOJA.garantia || 'A condição muda de carro para carro. Antes de fechar, peça no WhatsApp a garantia do carro que você escolheu, por escrito: o prazo e o que ela cobre.'],
  ['Vocês compram meu carro?', 'Compramos. Chame no WhatsApp com fotos, ano e km que fazemos uma proposta.'],
  ['Onde fica a loja?', 'Av. Comodoro Estácio Brígido, 2780, no Eng. Luciano Cavalcante, em Fortaleza.'],
];
