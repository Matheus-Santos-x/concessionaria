// fotos reais: preenchido pelo script tools/fotos-reais.cjs
import { FOTOS, CREDITOS } from './fotos.js';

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
  { pasta: '911', cor: '#3a4566', nomeCor: 'Azul metálico', marca: 'Porsche', modelo: '911 Turbo', ano: 2022, km: 14000, preco: 1289900 },
  { pasta: 'vermelho', cor: '#a5121b', nomeCor: 'Vermelho Brasa', marca: 'Honda', modelo: 'Sedã Sport', ano: 2023, km: 12500, preco: 189900 },
  { pasta: 'azul', cor: '#1d3550', nomeCor: 'Azul Abissal', marca: 'Jeep', modelo: 'SUV Trail 4x4', ano: 2023, km: 21000, preco: 259900 },
];
export const QUADROS_GIRO = 48;

export const MARCAS = ['Porsche', 'Chevrolet', 'Jeep', 'Volkswagen', 'Hyundai', 'Honda'];

// Cor do fundo enquanto cada marca está no centro da tela (paleta do site, não a da fabricante)
export const FUNDO_MARCA = ['#14161b', '#1b1d24', '#16201b', '#141b26', '#1e1a20', '#211714'];

/**
 * Estoque de exemplo com modelos reais. Preço, km, ano e cor são de EXEMPLO (loja de demonstração).
 * fotos: arquivos em public/img/carros/<slug>-N.webp (fotos reais com licença livre; créditos em CREDITOS).
 * foto: imagem provisória caso as fotos reais ainda não existam.
 */
const c = (id, marca, modelo, versao, tipo, ano, km, cambio, combustivel, motor, cor, preco) => ({
  id,
  slug: `${marca}-${modelo}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'),
  marca,
  modelo,
  versao,
  tipo,
  ano,
  km,
  cambio,
  combustivel,
  motor,
  cor,
  preco,
});
export const ESTOQUE = [
  c(1, 'Porsche', '911', 'Carrera', 'Cupê', 2021, 19000, 'Automático PDK', 'Gasolina', '3.0 biturbo', 'Branco', 749900),
  c(2, 'Porsche', 'Macan', 'T', 'SUV', 2022, 24000, 'Automático PDK', 'Gasolina', '2.0 turbo', 'Preto', 429900),
  c(3, 'Porsche', 'Cayenne', 'E-Hybrid Coupé', 'SUV', 2021, 31000, 'Automático', 'Híbrido', '3.0 V6 turbo + elétrico', 'Cinza', 519900),
  c(4, 'Chevrolet', 'Onix', 'Premier', 'Hatch', 2023, 18000, 'Automático', 'Flex', '1.0 turbo', 'Vermelho', 89900),
  c(5, 'Chevrolet', 'Tracker', 'RS', 'SUV', 2023, 22000, 'Automático', 'Flex', '1.2 turbo', 'Branco', 134900),
  c(6, 'Chevrolet', 'S10', 'High Country', 'Picape', 2022, 46000, 'Automático', 'Diesel', '2.8 turbodiesel', 'Prata', 229900),
  c(7, 'Jeep', 'Compass', 'Longitude', 'SUV', 2023, 21000, 'Automático', 'Flex', '1.3 turbo', 'Cinza', 169900),
  c(8, 'Jeep', 'Renegade', 'Sport', 'SUV', 2022, 33000, 'Automático', 'Flex', '1.3 turbo', 'Verde', 109900),
  c(9, 'Jeep', 'Commander', 'Limited', 'SUV', 2023, 17000, 'Automático', 'Flex', '1.3 turbo', 'Preto', 214900),
  c(10, 'Volkswagen', 'Polo', 'Highline', 'Hatch', 2023, 15000, 'Automático', 'Flex', '1.0 TSI', 'Azul', 94900),
  c(11, 'Volkswagen', 'T-Cross', 'Highline', 'SUV', 2023, 20000, 'Automático', 'Flex', '1.4 TSI', 'Branco', 139900),
  c(12, 'Volkswagen', 'Nivus', 'Highline', 'SUV', 2022, 28000, 'Automático', 'Flex', '1.0 TSI', 'Cinza', 119900),
  c(13, 'Hyundai', 'HB20', 'Platinum', 'Hatch', 2023, 16000, 'Automático', 'Flex', '1.0 turbo', 'Prata', 84900),
  c(14, 'Hyundai', 'Creta', 'Ultimate', 'SUV', 2023, 19000, 'Automático', 'Flex', '2.0', 'Branco', 149900),
  c(15, 'Hyundai', 'Tucson', 'GLS', 'SUV', 2022, 34000, 'Automático', 'Gasolina', '1.6 turbo', 'Preto', 159900),
  c(16, 'Honda', 'Civic', 'Touring', 'Sedã', 2021, 38000, 'CVT', 'Gasolina', '1.5 turbo', 'Cinza', 149900),
  c(17, 'Honda', 'HR-V', 'Touring', 'SUV', 2023, 14000, 'CVT', 'Gasolina', '1.5 turbo', 'Branco', 164900),
  c(18, 'Honda', 'City', 'Touring', 'Sedã', 2023, 21000, 'CVT', 'Flex', '1.5', 'Prata', 114900),
];
// fotos provisórias (render da loja) por tipo, até as fotos reais chegarem
const PROVISORIA = { Cupê: '01-cupe', SUV: '08-suv', Hatch: '04-cupe', Sedã: '05-seda', Picape: '10-suv' };
export const fotosDe = (carro) => {
  const reais = FOTOS[carro.slug];
  if (reais?.length) return reais.map((f) => `${import.meta.env.BASE_URL}img/carros/${f}`);
  return [`${import.meta.env.BASE_URL}img/estoque/${PROVISORIA[carro.tipo]}.webp`];
};
export { CREDITOS };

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
