const aurora = { url: "/images/aurora.jpg" };
const oliva = { url: "/images/oliva.jpg" };
const nori = { url: "/images/nori.jpg" };
const table = { url: "/images/table.jpg" };
const fusilli = { url: "/images/fusilli.jpg" };
const pasta = { url: "/images/pasta.jpg" };
const salmon = { url: "/images/salmon.jpg" };
const cake = { url: "/images/cake.jpg" };
const coffee = { url: "/images/coffee.jpg" };
const avocado = { url: "/images/avocado.jpg" };
const salad = { url: "/images/salad.jpg" };
const sushi = { url: "/images/sushi.jpg" };
const avocadoModel = { url: "/models/avocado.glb" };

export const homeCover = table.url;
export const categories = ["Starters", "Mains", "Desserts", "Drinks"] as const;
export type Category = (typeof categories)[number];
export const cuisineFilters = [
  { id: "all", name: "All", illustration: "/illustrations/all.svg" },
  { id: "asian", name: "Asian", illustration: "/illustrations/asian.svg" },
  { id: "mediterranean", name: "Mediterranean", illustration: "/illustrations/mediterranean.svg" },
  { id: "cafe", name: "Cafés", illustration: "/illustrations/cafe.svg" },
  { id: "pasta", name: "Pasta", illustration: "/illustrations/pasta.svg" },
  { id: "seafood", name: "Seafood", illustration: "/illustrations/seafood.svg" },
  { id: "salads", name: "Salads", illustration: "/illustrations/salads.svg" },
  { id: "desserts", name: "Desserts", illustration: "/illustrations/desserts.svg" },
] as const;
export type CuisineFilter = (typeof cuisineFilters)[number]["id"];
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
  cuisineCategories: Exclude<CuisineFilter, "all">[];
  description: string;
  image: string;
  cover: string;
  location: string;
  locationAliases: string[];
  /** Approximate demo area reference, never a verified restaurant address. */
  areaCoordinates: { latitude: number; longitude: number };
  dishes: Dish[];
}
const freshAvocado: Dish = {
  id: "abacate",
  name: "Fresh avocado",
  category: "Starters",
  price: 18,
  description: "Ripe avocado, fresh lime and a pinch of sea salt.",
  details:
    "Half a fresh avocado with lime and sea salt on the side. The 3D model shows the ingredient, not the plated dish.",
  image: avocado.url,
  modelGlb: avocadoModel.url,
  modelScale: "2 2 2",
  modelSizeLabel:
    "Demo model. Physical scale is not calibrated; serving size and presentation may vary.",
};
export const restaurants: Restaurant[] = [
  {
    slug: "cafe-aurora",
    name: "Café Aurora",
    cuisine: "Coffee & comfort food",
    cuisineCategories: ["cafe", "pasta", "seafood", "salads", "desserts"],
    location: "Roy Avenue, Winnipeg",
    locationAliases: ["Weston"],
    // Fictional demo location; area reference from the City of Winnipeg Road Network.
    areaCoordinates: { latitude: 49.91621, longitude: -97.18431 },
    description: "Slow mornings, fresh ingredients and a comforting cup of coffee.",
    image: aurora.url,
    cover: aurora.url,
    dishes: [
      freshAvocado,
      {
        id: "salada",
        name: "Seasonal salad",
        category: "Starters",
        price: 32,
        image: salad.url,
        description: "Fresh greens, seasonal vegetables and house dressing.",
        details:
          "Mixed greens, carrot, tomato and fresh vegetables with seeds and lemon vinaigrette. Prepared fresh daily.",
      },
      {
        id: "massa",
        name: "Pesto pasta",
        category: "Mains",
        price: 48,
        image: pasta.url,
        description: "Handmade pasta, basil pesto and shaved Parmesan.",
        details:
          "Durum wheat pasta with fresh basil pesto, extra virgin olive oil, nuts and Parmesan. Contains wheat, milk and nuts.",
      },
      {
        id: "salmao",
        name: "House salmon",
        category: "Mains",
        price: 68,
        image: salmon.url,
        description: "Grilled salmon with fresh vegetables and herbs.",
        details:
          "Grilled salmon fillet with seasonal vegetables and herb oil. Serves one. Contains fish.",
      },
      {
        id: "bolo",
        name: "Chocolate cake",
        category: "Desserts",
        price: 24,
        image: cake.url,
        description: "A generous slice with a rich chocolate frosting.",
        details:
          "Soft homemade chocolate cake with creamy frosting, served by the slice. Contains milk, eggs and wheat.",
      },
      {
        id: "cafe",
        name: "Cappuccino",
        category: "Drinks",
        price: 14,
        image: coffee.url,
        description: "Specialty espresso with silky steamed milk.",
        details:
          "Freshly brewed Brazilian coffee with steamed whole milk and a delicate layer of foam. 180 ml cup. Contains milk.",
      },
    ],
  },
  {
    slug: "oliva-bistro",
    name: "Oliva Bistrô",
    cuisine: "Mediterranean kitchen",
    cuisineCategories: ["mediterranean", "pasta", "seafood", "desserts"],
    location: "Corydon Avenue, Winnipeg",
    locationAliases: ["Earl Grey"],
    // Fictional demo location; area reference from the City of Winnipeg Road Network.
    areaCoordinates: { latitude: 49.8738, longitude: -97.14431 },
    description: "Mediterranean flavors, handmade pasta and beautifully simple ingredients.",
    image: oliva.url,
    cover: table.url,
    dishes: [
      {
        id: "fusilli",
        name: "Tomato fusilli",
        category: "Starters",
        price: 46,
        image: fusilli.url,
        description: "A small serving of fusilli with tomatoes and basil.",
        details:
          "A starter portion of fusilli in tomato sauce with cherry tomatoes, basil and extra virgin olive oil. Contains wheat.",
      },
      { ...freshAvocado, price: 22 },
      {
        id: "pesto",
        name: "Pesto linguine",
        category: "Mains",
        price: 58,
        image: pasta.url,
        description: "Handmade linguine with fresh basil pesto.",
        details:
          "House-made linguine with basil pesto, nuts and aged Parmesan. Serves one. Contains wheat, milk and nuts.",
      },
      {
        id: "salmao",
        name: "Mediterranean salmon",
        category: "Mains",
        price: 82,
        image: salmon.url,
        description: "Salmon with roasted vegetables and herb oil.",
        details:
          "Grilled salmon with roasted seasonal vegetables and fresh herb oil. Serves one. Contains fish.",
      },
      {
        id: "chocolate",
        name: "Chocolate tart",
        category: "Desserts",
        price: 28,
        image: cake.url,
        description: "Intense chocolate with a silky ganache.",
        details:
          "A slice of handmade chocolate tart with velvety ganache. Contains milk, eggs and wheat.",
      },
      {
        id: "espresso",
        name: "Espresso",
        category: "Drinks",
        price: 9,
        image: coffee.url,
        description: "Full-bodied, aromatic Brazilian coffee.",
        details: "Specialty Brazilian beans, freshly ground and brewed. 50 ml cup.",
      },
    ],
  },
  {
    slug: "nori-cozinha-japonesa",
    name: "Nori",
    cuisine: "Japanese kitchen",
    cuisineCategories: ["asian", "seafood", "salads", "desserts"],
    location: "Ottawa Avenue, Winnipeg",
    locationAliases: ["Chalmers"],
    // Fictional demo location; area reference from the City of Winnipeg Road Network.
    areaCoordinates: { latitude: 49.91969, longitude: -97.10881 },
    description: "Fresh Japanese dishes, thoughtfully prepared and perfectly balanced.",
    image: nori.url,
    cover: sushi.url,
    dishes: [
      {
        id: "salada",
        name: "Garden salad",
        category: "Starters",
        price: 26,
        image: salad.url,
        description: "Leafy greens, fresh vegetables and a light vinaigrette.",
        details: "Fresh seasonal greens and vegetables with a light citrus dressing. Serves one.",
      },
      {
        id: "combinado",
        name: "Nori sushi selection",
        category: "Mains",
        price: 78,
        image: sushi.url,
        description: "A chef-selected assortment of 16 sushi pieces.",
        details:
          "16 freshly prepared sushi pieces and salmon rolls. Served with ginger, wasabi and soy sauce. Contains fish, soy and wheat.",
      },
      {
        id: "salmao",
        name: "Grilled salmon",
        category: "Mains",
        price: 72,
        image: salmon.url,
        description: "Grilled salmon with seasonal vegetables.",
        details:
          "Gently grilled salmon fillet with vegetables and house sauce on the side. Contains fish and soy.",
      },
      {
        id: "bolo",
        name: "House chocolate cake",
        category: "Desserts",
        price: 22,
        image: cake.url,
        description: "Soft chocolate cake for a sweet finish.",
        details:
          "A slice of handmade chocolate cake with creamy frosting. Contains wheat, milk and eggs.",
      },
      {
        id: "cafe",
        name: "Specialty coffee",
        category: "Drinks",
        price: 10,
        image: coffee.url,
        description: "Freshly brewed single-origin Brazilian coffee.",
        details: "Aromatic Brazilian specialty coffee with balanced acidity. 100 ml cup.",
      },
    ],
  },
];
export function getRestaurant(slug: string) {
  return restaurants.find((r) => r.slug === slug);
}
export function filterDishes(dishes: Dish[], query: string, category: string) {
  const normalized = query
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  return dishes.filter(
    (d) =>
      (category === "All" || d.category === category) &&
      d.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .includes(normalized),
  );
}
export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(price);
}

export function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
export function searchRestaurants(query: string): Restaurant[] {
  const value = normalizeSearch(query);
  return restaurants
    .filter((restaurant) => normalizeSearch(restaurant.name).includes(value))
    .sort(
      (a, b) =>
        Number(normalizeSearch(b.name).startsWith(value)) -
        Number(normalizeSearch(a.name).startsWith(value)),
    );
}
