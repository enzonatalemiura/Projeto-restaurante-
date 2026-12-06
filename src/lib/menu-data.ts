import aurora from '@/assets/aurora.jpg.asset.json';
import oliva from '@/assets/oliva.jpg.asset.json';
import nori from '@/assets/nori.jpg.asset.json';
import table from '@/assets/table.jpg.asset.json';
import burrata from '@/assets/burrata.jpg.asset.json';
import pasta from '@/assets/pasta.jpg.asset.json';
import salmon from '@/assets/salmon.jpg.asset.json';
import cake from '@/assets/cake.jpg.asset.json';
import coffee from '@/assets/coffee.jpg.asset.json';
import avocado from '@/assets/avocado.jpg.asset.json';
import salad from '@/assets/salad.jpg.asset.json';
import sushi from '@/assets/sushi.jpg.asset.json';
import avocadoModel from '@/assets/models/avocado.glb.asset.json';

export const homeCover = table.url;
export const categories = ['Entradas', 'Pratos principais', 'Sobremesas', 'Bebidas'] as const;
export type Category = typeof categories[number];
export interface Dish {
  id: string;
  name: string;
  description: string;
  details: string;
  price: number;
  category: Category;
  image: string;
  modelGlb?: string;
  modelUsdz?: string;
  modelScale?: string;
  modelSizeLabel?: string;
}
export interface Restaurant {
  slug: string;
  name: string;
  cuisine: string;
  description: string;
  image: string;
  cover: string;
  location: string;
  dishes: Dish[];
}
const freshAvocado: Dish = {
  id: 'abacate', name: 'Abacate fresco', category: 'Entradas', price: 18,
  description: 'Abacate maduro, limão fresco e uma pitada de flor de sal.',
  details: 'Uma entrada leve com meio abacate fresco, servido com limão e flor de sal à parte. O modelo 3D demonstra o ingrediente, não a apresentação completa do prato.',
  image: avocado.url, modelGlb: avocadoModel.url, modelScale: '2 2 2',
  modelSizeLabel: 'Modelo demonstrativo com aproximadamente 12,6 cm de comprimento. A porção servida pode variar.',
};
export const restaurants: Restaurant[] = [
  {
    slug: 'cafe-aurora', name: 'Café Aurora', cuisine: 'Café & cozinha afetiva', location: 'Pinheiros, São Paulo',
    description: 'Café passado sem pressa, ingredientes frescos e o aconchego de uma boa mesa.',
    image: aurora.url, cover: aurora.url,
    dishes: [
      freshAvocado,
      { id: 'salada', name: 'Salada da estação', category: 'Entradas', price: 32, image: salad.url, description: 'Folhas frescas, legumes da estação e molho da casa.', details: 'Mix de folhas, cenoura, tomate e legumes frescos, finalizado com sementes e vinagrete de limão. Uma entrada leve preparada diariamente.' },
      { id: 'massa', name: 'Pasta ao pesto', category: 'Pratos principais', price: 48, image: pasta.url, description: 'Massa artesanal, pesto de manjericão e parmesão.', details: 'Massa de grano duro com pesto de manjericão fresco, azeite extravirgem, castanhas e lascas de parmesão. Contém glúten, leite e castanhas.' },
      { id: 'salmao', name: 'Salmão da casa', category: 'Pratos principais', price: 68, image: salmon.url, description: 'Salmão grelhado com legumes frescos e ervas.', details: 'Filé de salmão grelhado no ponto, servido com legumes da estação e azeite de ervas. Uma porção individual. Contém peixe.' },
      { id: 'bolo', name: 'Bolo de chocolate', category: 'Sobremesas', price: 24, image: cake.url, description: 'Uma fatia generosa, com cobertura de chocolate.', details: 'Bolo caseiro de chocolate com massa macia e cobertura cremosa. Preparado em nossa cozinha e servido em fatias. Contém leite, ovos e glúten.' },
      { id: 'cafe', name: 'Cappuccino', category: 'Bebidas', price: 14, image: coffee.url, description: 'Espresso especial e leite vaporizado, na medida certa.', details: 'Café de origem brasileira, extraído na hora, com leite integral vaporizado e uma delicada camada de espuma. Xícara de 180 ml. Contém leite.' },
    ],
  },
  {
    slug: 'oliva-bistro', name: 'Oliva Bistrô', cuisine: 'Cozinha mediterrânea', location: 'Jardins, São Paulo',
    description: 'Sabores do Mediterrâneo, massas artesanais e ingredientes que falam por si.',
    image: oliva.url, cover: table.url,
    dishes: [
      { id: 'burrata', name: 'Burrata com tomates', category: 'Entradas', price: 46, image: burrata.url, description: 'Burrata cremosa, tomates assados e manjericão.', details: 'Burrata fresca servida com tomates cereja assados, manjericão e azeite extravirgem. Acompanha pão artesanal. Contém leite e glúten.' },
      { ...freshAvocado, price: 22 },
      { id: 'pesto', name: 'Linguine ao pesto', category: 'Pratos principais', price: 58, image: pasta.url, description: 'Linguine artesanal e pesto fresco de manjericão.', details: 'Linguine feito na casa, envolvido em pesto de manjericão, castanhas e parmesão curado. Porção individual. Contém glúten, leite e castanhas.' },
      { id: 'salmao', name: 'Salmão mediterrâneo', category: 'Pratos principais', price: 82, image: salmon.url, description: 'Salmão, legumes assados e azeite de ervas.', details: 'Salmão grelhado com seleção de legumes assados e azeite aromatizado com ervas frescas. Porção individual. Contém peixe.' },
      { id: 'chocolate', name: 'Torta de chocolate', category: 'Sobremesas', price: 28, image: cake.url, description: 'Chocolate intenso e cobertura cremosa.', details: 'Uma fatia de torta de chocolate com ganache aveludada, preparada artesanalmente. Contém leite, ovos e glúten.' },
      { id: 'espresso', name: 'Café espresso', category: 'Bebidas', price: 9, image: coffee.url, description: 'Café brasileiro, encorpado e aromático.', details: 'Espresso de grãos especiais brasileiros, moídos e extraídos na hora. Uma xícara de 50 ml.' },
    ],
  },
  {
    slug: 'nori-cozinha-japonesa', name: 'Nori', cuisine: 'Cozinha japonesa', location: 'Liberdade, São Paulo',
    description: 'A delicadeza da cozinha japonesa em pratos frescos, feitos com cuidado e equilíbrio.',
    image: nori.url, cover: sushi.url,
    dishes: [
      { id: 'salada', name: 'Salada de folhas', category: 'Entradas', price: 26, image: salad.url, description: 'Folhas, legumes frescos e vinagrete suave.', details: 'Folhas e legumes da estação com molho levemente cítrico, preparados na hora. Porção individual.' },
      { id: 'combinado', name: 'Combinado Nori', category: 'Pratos principais', price: 78, image: sushi.url, description: 'Seleção do chef com 16 peças de sushi.', details: 'Seleção de 16 peças, entre sushis e rolls de salmão, preparados na hora. Acompanha gengibre, wasabi e shoyu. Contém peixe, soja e glúten.' },
      { id: 'salmao', name: 'Salmão grelhado', category: 'Pratos principais', price: 72, image: salmon.url, description: 'Salmão grelhado com legumes da estação.', details: 'Filé de salmão delicadamente grelhado, servido com legumes e molho da casa à parte. Contém peixe e soja.' },
      { id: 'bolo', name: 'Chocolate da casa', category: 'Sobremesas', price: 22, image: cake.url, description: 'Bolo macio de chocolate para finalizar.', details: 'Fatia de bolo de chocolate artesanal com cobertura cremosa. Contém glúten, leite e ovos.' },
      { id: 'cafe', name: 'Café especial', category: 'Bebidas', price: 10, image: coffee.url, description: 'Café de origem brasileira, preparado na hora.', details: 'Café especial brasileiro, aromático e de acidez equilibrada. Xícara de 100 ml.' },
    ],
  },
];
export function getRestaurant(slug: string) { return restaurants.find(r => r.slug === slug); }
export function filterDishes(dishes: Dish[], query: string, category: string) {
  const normalized = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  return dishes.filter(d => (category === 'Todos' || d.category === category) && d.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(normalized));
}
export function formatPrice(price: number) { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price); }