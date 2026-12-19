// Todos os dados da loja ficam aqui. Esta é uma LOJA DE EXEMPLO: nome, preços, km e endereço
// são fictícios. Para um cliente real, troque tudo neste arquivo (e as fotos em public/img/estoque).

export const LOJA = {
  nome: 'VORTO',
  sobrenome: 'Seminovos',
  // Coloque o número real com DDI e DDD, só dígitos (ex.: '5511999999999').
  // Vazio: o link abre o WhatsApp para a pessoa escolher o contato.
  whatsapp: '',
  endereco: 'Endereço da loja (exemplo)',
  cidade: 'Sua cidade · UF',
  horario: ['Seg a sex · 9h às 19h (exemplo)', 'Sábado · 9h às 14h (exemplo)'],
  aviso: 'Loja de demonstração: carros, preços e condições são exemplos.',
};

export function linkWhatsapp(texto) {
  const base = LOJA.whatsapp ? `https://wa.me/${LOJA.whatsapp}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(texto)}`;
}

export const reais = (v) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

/** Carros do destaque (giro de 360°). As pastas ficam em public/img/giro-<pasta>. */
export const DESTAQUES = [
  { pasta: 'prata', cor: '#aab2bb', nomeCor: 'Prata Lunar', marca: 'Porsche', modelo: 'Cupê GT', ano: 2022, km: 18000, preco: 489900 },
  { pasta: 'vermelho', cor: '#a5121b', nomeCor: 'Vermelho Brasa', marca: 'Honda', modelo: 'Sedã Sport', ano: 2023, km: 12500, preco: 189900 },
  { pasta: 'azul', cor: '#1d3550', nomeCor: 'Azul Abissal', marca: 'Jeep', modelo: 'SUV Trail 4x4', ano: 2023, km: 21000, preco: 259900 },
];
export const QUADROS_GIRO = 48;

export const MARCAS = ['Porsche', 'Chevrolet', 'Jeep', 'Volkswagen', 'Hyundai', 'Honda'];

// Cor do fundo enquanto cada marca está no centro da tela (paleta do site, não a da fabricante)
export const FUNDO_MARCA = ['#14161b', '#1b1d24', '#16201b', '#141b26', '#1e1a20', '#211714'];

/** Estoque de exemplo. foto = arquivo em public/img/estoque. */
export const ESTOQUE = [
  { id: 1, marca: 'Porsche', modelo: 'Cupê GT', tipo: 'Cupê', ano: 2022, km: 18000, cambio: 'Automático', preco: 489900, foto: '01-cupe' },
  { id: 2, marca: 'Porsche', modelo: 'Cupê GT Black', tipo: 'Cupê', ano: 2021, km: 26000, cambio: 'Automático', preco: 459900, foto: '02-cupe' },
  { id: 3, marca: 'Chevrolet', modelo: 'Cupê V8', tipo: 'Cupê', ano: 2020, km: 34000, cambio: 'Automático', preco: 329900, foto: '03-cupe' },
  { id: 4, marca: 'Volkswagen', modelo: 'Cupê Turbo', tipo: 'Cupê', ano: 2022, km: 15000, cambio: 'Automático', preco: 219900, foto: '04-cupe' },
  { id: 5, marca: 'Honda', modelo: 'Sedã Sport', tipo: 'Sedã', ano: 2023, km: 12500, cambio: 'CVT', preco: 189900, foto: '05-seda' },
  { id: 6, marca: 'Chevrolet', modelo: 'Sedã Premier', tipo: 'Sedã', ano: 2022, km: 29000, cambio: 'Automático', preco: 139900, foto: '06-seda' },
  { id: 7, marca: 'Volkswagen', modelo: 'Sedã Highline', tipo: 'Sedã', ano: 2021, km: 41000, cambio: 'Automático', preco: 119900, foto: '07-seda' },
  { id: 8, marca: 'Jeep', modelo: 'SUV Trail 4x4', tipo: 'SUV', ano: 2023, km: 21000, cambio: 'Automático', preco: 259900, foto: '08-suv' },
  { id: 9, marca: 'Hyundai', modelo: 'SUV Ultimate', tipo: 'SUV', ano: 2022, km: 33000, cambio: 'Automático', preco: 169900, foto: '09-suv' },
  { id: 10, marca: 'Jeep', modelo: 'SUV Limited', tipo: 'SUV', ano: 2021, km: 47000, cambio: 'Automático', preco: 179900, foto: '10-suv' },
  { id: 11, marca: 'Hyundai', modelo: 'SUV Platinum', tipo: 'SUV', ano: 2023, km: 9000, cambio: 'Automático', preco: 199900, foto: '11-suv' },
  { id: 12, marca: 'Honda', modelo: 'Sedã Touring', tipo: 'Sedã', ano: 2022, km: 24000, cambio: 'CVT', preco: 169900, foto: '12-seda' },
];

export const OFERTA = {
  avista: 189900,
  parcelas: 18,
  parcelaMin: 2890,
  garantia: '12 meses',
};

export const DIFERENCIAIS = [
  'Laudo cautelar aprovado',
  'Garantia de 12 meses',
  'Financiamento em até 60x',
  'Aceitamos seu carro na troca',
  'Revisado e higienizado',
  'Test drive com hora marcada',
];
