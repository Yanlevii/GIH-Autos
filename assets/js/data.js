/* =========================================================
   GIH AUTOS — dados da loja e do estoque
   ---------------------------------------------------------
   É AQUI que a loja edita os carros. Cada carro é um objeto.
   Preços confirmados no Instagram: BYD Song, Fox 2011 e HB20 2019.
   Os demais preços, anos, km e fichas são de DEMONSTRAÇÃO —
   troque pelos dados reais antes de colocar no ar.
   Fotos: assets/img/carros/<nome>.webp  +  <nome>-t.webp (miniatura)
   (pode escrever o nome com .jpg: o site procura o .webp igual)
   status: 'disponivel' | 'reservado' | 'vendido' | 'preparando' (escondido do site)
   diasPatio: há quantos dias o carro está na loja (demonstração).
   Pelo painel (painel.html) a loja cadastra e edita sem mexer aqui.
   ========================================================= */

window.LOJA = {
  nome: 'GIH Autos',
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
  // confirmar o horário real com a loja
  horario: [
    ['Segunda a sexta', '08h às 18h'],
    ['Sábado', '08h às 13h'],
    ['Domingo', 'Fechado'],
  ],
  financiamento: { entrada: 30, maxParcelas: 60, taxaMes: 1.79 },   // taxa de referência (demo)
  cartao: { maxParcelas: 18, taxaMes: 2.49 },          // taxa de referência (demo)
};

/* estilo: hatch | sedan | suv | picape */
window.ESTOQUE = [
  {
    id: 'byd-song-plus', marca: 'BYD', modelo: 'Song Plus', versao: 'GS DM Híbrido',
    ano: 2025, km: 8000, preco: 219900, motor: '1.5 Híbrido', cambio: 'Automático', combustivel: 'Híbrido plug-in',
    estilo: 'suv', cor: 'Branco', portas: 4, placa: '',
    fotos: ['byd-song.jpg'], destaque: true, status: 'disponivel',
    opcionais: ['Teto solar panorâmico', 'Central multimídia giratória', 'Câmera 360°', 'Bancos em couro', 'Piloto automático adaptativo', 'Carregador por indução'],
    descricao: 'Economia na rotina, conforto, segurança e resposta imediata. Híbrido plug-in que roda no elétrico na cidade e tem autonomia de sobra na estrada.',
    frames360: [], diasPatio: 6,
  },
  {
    id: 'renault-duster', marca: 'Renault', modelo: 'Duster', versao: 'Intense 1.6 CVT',
    ano: 2022, km: 41000, preco: 98900, motor: '1.6 16V', cambio: 'Automático CVT', combustivel: 'Flex',
    estilo: 'suv', cor: 'Branco', portas: 4, placa: '',
    fotos: ['renault-duster-b.jpg', 'renault-duster.jpg'], destaque: true, status: 'disponivel',
    opcionais: ['Central multimídia', 'Câmera de ré', 'Rodas de liga leve', 'Ar-condicionado', 'Direção elétrica'],
    descricao: 'SUV espaçoso e valente, ótimo para a família e para pegar estrada. Revisões em dia.',
    frames360: [], diasPatio: 12,
  },
  {
    id: 'hyundai-hb20-2019', marca: 'Hyundai', modelo: 'HB20', versao: '1.0 Comfort',
    ano: 2019, km: 68000, preco: 51900, motor: '1.0 12V', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Branco', portas: 4, placa: '',
    fotos: ['hyundai-hb20.jpg'], destaque: true, status: 'disponivel',
    opcionais: ['Ar-condicionado', 'Direção hidráulica', 'Vidros e travas elétricas'],
    descricao: 'Economia, conforto e estilo em um só carro. Compacto e versátil para o dia a dia.',
    frames360: [], diasPatio: 19,
  },
  {
    id: 'nissan-versa', marca: 'Nissan', modelo: 'Versa', versao: 'Advance CVT',
    ano: 2021, km: 39000, preco: 94900, motor: '1.6 16V', cambio: 'Automático CVT', combustivel: 'Flex',
    estilo: 'sedan', cor: 'Azul', portas: 4, placa: '',
    fotos: ['nissan-versa.jpg'], destaque: true, status: 'disponivel',
    opcionais: ['Central multimídia', 'Câmera de ré', 'Alerta de ponto cego', 'Frenagem autônoma'],
    descricao: 'Sedã com porta-malas grande, câmbio automático e itens de segurança de carro maior.',
    frames360: [], diasPatio: 27,
  },
  {
    id: 'renault-kwid', marca: 'Renault', modelo: 'Kwid', versao: 'Zen 1.0',
    ano: 2023, km: 22000, preco: 54900, motor: '1.0 12V', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Branco', portas: 4, placa: '',
    fotos: ['renault-kwid.jpg'], destaque: false, status: 'disponivel',
    opcionais: ['Ar-condicionado', 'Direção elétrica', '4 airbags'],
    descricao: 'Um dos carros mais econômicos do Brasil. Ideal para o primeiro carro ou para rodar todo dia.',
    frames360: [], diasPatio: 34,
  },
  {
    id: 'fiat-mobi', marca: 'Fiat', modelo: 'Mobi', versao: 'Like 1.0',
    ano: 2022, km: 35000, preco: 49900, motor: '1.0 Fire', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Branco', portas: 4, placa: '',
    fotos: ['fiat-mobi.jpg'], destaque: false, status: 'disponivel',
    opcionais: ['Ar-condicionado', 'Direção hidráulica', 'Vidros elétricos'],
    descricao: 'Compacto, fácil de estacionar e barato de manter.',
    frames360: [], diasPatio: 41,
  },
  {
    id: 'chevrolet-onix', marca: 'Chevrolet', modelo: 'Onix', versao: 'LT 1.0',
    ano: 2019, km: 72000, preco: 52900, motor: '1.0 8V', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Prata', portas: 4, placa: '',
    fotos: ['chevrolet-onix.jpg'], destaque: false, status: 'disponivel',
    opcionais: ['Central MyLink', 'Ar-condicionado', 'Direção elétrica'],
    descricao: 'O hatch mais vendido do Brasil por anos. Manutenção fácil e boa revenda.',
    frames360: [], diasPatio: 48,
  },
  {
    id: 'vw-fox-2011', marca: 'Volkswagen', modelo: 'Fox', versao: 'Trend 1.0',
    ano: 2011, km: 128000, preco: 31900, motor: '1.0 8V', cambio: 'Manual', combustivel: 'Flex',
    estilo: 'hatch', cor: 'Cinza', portas: 4, placa: '',
    fotos: ['vw-fox.jpg'], destaque: false, status: 'disponivel',
    opcionais: ['Ar-condicionado', 'Direção hidráulica'],
    descricao: 'Um carro hatch ideal para você e sua família: econômico, confortável e com design moderno.',
    frames360: [], diasPatio: 72,
  },
  {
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
  { id: '50a80',   nome: 'Mais de R$ 50 até 80 mil',      min: 50000,  max: 80000 },
  { id: '80a130',  nome: 'Mais de R$ 80 até 130 mil',     min: 80000,  max: 130000 },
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
  ['Os carros têm garantia?', 'Todos passam por vistoria antes da entrega. Pergunte as condições de garantia de cada carro pelo WhatsApp.'],
  ['Vocês compram meu carro?', 'Compramos. Chame no WhatsApp com fotos, ano e km que fazemos uma proposta.'],
  ['Onde fica a loja?', 'Av. Comodoro Estácio Brígido, 2780, no Eng. Luciano Cavalcante, em Fortaleza.'],
];
