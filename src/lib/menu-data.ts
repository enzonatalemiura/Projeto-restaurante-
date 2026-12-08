const aurora = { url: "/images/aurora.jpg" };
const oliva = { url: "/images/oliva.jpg" };
const nori = { url: "/images/nori.jpg" };
const table = { url: "/images/table.jpg" };
const fusilli = { url: "/images/tomato-fusilli-serving.jpg" };
const pasta = { url: "/images/pasta.jpg" };
const salmon = { url: "/images/salmon.jpg" };
const cake = { url: "/images/chocolate-cake-slice.jpg" };
const cappuccino = { url: "/images/cappuccino-cup.jpg" };
const espresso = { url: "/images/espresso-cup.jpg" };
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
export interface DishNutrition {
  serving: string;
  energyKcal: number;
  proteinG: number;
  carbohydratesG: number;
  fatG: number;
  fiberG: number;
  sugarsG: number;
  sodiumMg: number;
}
export interface Dish {
  id: string;
  name: string;
  description: string;
  details: string;
  price: number;
  category: Category;
  image: string;
  /** Illustrative demo values per serving. */
  nutrition?: DishNutrition;
  allergens?: readonly string[];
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
  nutrition: {
    serving: "½ avocado",
    energyKcal: 120,
    proteinG: 2,
    carbohydratesG: 6,
    fatG: 11,
    fiberG: 5,
    sugarsG: 1,
    sodiumMg: 120,
  },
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
    cuisineCategories: ["cafe", "seafood", "salads", "desserts"],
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
        nutrition: {
          serving: "1 bowl",
          energyKcal: 160,
          proteinG: 4,
          carbohydratesG: 14,
          fatG: 10,
          fiberG: 4,
          sugarsG: 6,
          sodiumMg: 250,
        },
        description: "Fresh greens, seasonal vegetables and house dressing.",
        details:
          "Mixed greens, carrot, tomato and fresh vegetables with seeds and lemon vinaigrette. Prepared fresh daily.",
      },
      {
        id: "grilled-chicken-sandwich",
        name: "Grilled chicken sandwich",
        category: "Mains",
        price: 48,
        image: "/images/aurora-chicken-sandwich.jpg",
        description: "Grilled chicken, crunchy lettuce and lemon mayo.",
        details: "Grilled chicken, crisp lettuce and lemon mayo on a toasted wheat bun.",
        nutrition: {
          serving: "1 sandwich",
          energyKcal: 520,
          proteinG: 34,
          carbohydratesG: 45,
          fatG: 22,
          fiberG: 3,
          sugarsG: 5,
          sodiumMg: 740,
        },
        allergens: ["Eggs", "Wheat (gluten)"],
      },
      {
        id: "salmao",
        name: "House salmon",
        category: "Mains",
        price: 68,
        image: "/images/grilled-salmon-serving.jpg",
        nutrition: {
          serving: "1 plate",
          energyKcal: 430,
          proteinG: 36,
          carbohydratesG: 16,
          fatG: 25,
          fiberG: 5,
          sugarsG: 6,
          sodiumMg: 410,
        },
        allergens: ["Fish"],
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
        nutrition: {
          serving: "1 slice",
          energyKcal: 420,
          proteinG: 5,
          carbohydratesG: 58,
          fatG: 20,
          fiberG: 3,
          sugarsG: 42,
          sodiumMg: 300,
        },
        allergens: ["Milk", "Eggs", "Wheat (gluten)"],
        description: "A generous slice with a rich chocolate frosting.",
        details:
          "Soft homemade chocolate cake with creamy frosting, served by the slice. Contains milk, eggs and wheat.",
      },
      {
        id: "cafe",
        name: "Cappuccino",
        category: "Drinks",
        price: 14,
        image: cappuccino.url,
        nutrition: {
          serving: "180 mL",
          energyKcal: 90,
          proteinG: 5,
          carbohydratesG: 7,
          fatG: 5,
          fiberG: 0,
          sugarsG: 7,
          sodiumMg: 65,
        },
        allergens: ["Milk"],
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
        nutrition: {
          serving: "1 starter portion",
          energyKcal: 290,
          proteinG: 9,
          carbohydratesG: 46,
          fatG: 8,
          fiberG: 4,
          sugarsG: 6,
          sodiumMg: 320,
        },
        allergens: ["Wheat (gluten)"],
        description: "A small serving of fusilli with tomatoes and basil.",
        details:
          "A starter portion of fusilli in tomato sauce with cherry tomatoes, basil and extra virgin olive oil. Contains wheat.",
      },
      {
        id: "whipped-ricotta-pita",
        name: "Whipped ricotta & pita",
        category: "Starters",
        price: 26,
        image: "/images/whipped-ricotta-pita.jpg",
        description: "Silky ricotta with warm pita and olive oil.",
        details: "Whipped ricotta with olive oil, cracked pepper and warm wheat pita.",
        nutrition: {
          serving: "1 starter portion",
          energyKcal: 290,
          proteinG: 12,
          carbohydratesG: 28,
          fatG: 15,
          fiberG: 2,
          sugarsG: 3,
          sodiumMg: 360,
        },
        allergens: ["Milk", "Wheat (gluten)"],
      },
      {
        id: "pesto",
        name: "Pesto linguine",
        category: "Mains",
        price: 58,
        image: pasta.url,
        nutrition: {
          serving: "1 plate",
          energyKcal: 610,
          proteinG: 21,
          carbohydratesG: 72,
          fatG: 26,
          fiberG: 5,
          sugarsG: 4,
          sodiumMg: 660,
        },
        allergens: ["Wheat (gluten)", "Milk", "Nuts"],
        description: "Handmade linguine with fresh basil pesto.",
        details:
          "House-made linguine with basil pesto, nuts and aged Parmesan. Serves one. Contains wheat, milk and nuts.",
      },
      {
        id: "salmao",
        name: "Mediterranean salmon",
        category: "Mains",
        price: 82,
        image: "/images/grilled-salmon-serving.jpg",
        nutrition: {
          serving: "1 plate",
          energyKcal: 470,
          proteinG: 38,
          carbohydratesG: 20,
          fatG: 27,
          fiberG: 5,
          sugarsG: 7,
          sodiumMg: 460,
        },
        allergens: ["Fish"],
        description: "Salmon with roasted vegetables and herb oil.",
        details:
          "Grilled salmon with roasted seasonal vegetables and fresh herb oil. Serves one. Contains fish.",
      },
      {
        id: "classic-tiramisu",
        name: "Classic tiramisu",
        category: "Desserts",
        price: 28,
        image: "/images/oliva-tiramisu.jpg",
        description: "Mascarpone, espresso and a dusting of cocoa.",
        details: "Espresso-soaked ladyfingers layered with mascarpone and dusted with cocoa.",
        nutrition: {
          serving: "1 slice",
          energyKcal: 390,
          proteinG: 7,
          carbohydratesG: 42,
          fatG: 22,
          fiberG: 2,
          sugarsG: 27,
          sodiumMg: 135,
        },
        allergens: ["Milk", "Eggs", "Wheat (gluten)"],
      },
      {
        id: "espresso",
        name: "Espresso",
        category: "Drinks",
        price: 9,
        image: espresso.url,
        nutrition: {
          serving: "50 mL",
          energyKcal: 4,
          proteinG: 0,
          carbohydratesG: 1,
          fatG: 0,
          fiberG: 0,
          sugarsG: 0,
          sodiumMg: 6,
        },
        description: "Full-bodied, aromatic Brazilian coffee.",
        details: "Specialty Brazilian beans, freshly ground and brewed. 50 ml cup.",
      },
    ],
  },
  {
    slug: "nori-cozinha-japonesa",
    name: "Nori",
    cuisine: "Japanese kitchen",
    cuisineCategories: ["asian", "seafood", "desserts"],
    location: "Ottawa Avenue, Winnipeg",
    locationAliases: ["Chalmers"],
    // Fictional demo location; area reference from the City of Winnipeg Road Network.
    areaCoordinates: { latitude: 49.91969, longitude: -97.10881 },
    description: "Fresh Japanese dishes, thoughtfully prepared and perfectly balanced.",
    image: nori.url,
    cover: sushi.url,
    dishes: [
      {
        id: "sea-salt-edamame",
        name: "Sea salt edamame",
        category: "Starters",
        price: 24,
        image: "/images/sea-salt-edamame.jpg",
        description: "Warm edamame pods with flaky sea salt.",
        details: "Steamed edamame pods tossed with a pinch of sea salt.",
        nutrition: {
          serving: "1 bowl (about 100 g shelled)",
          energyKcal: 125,
          proteinG: 12,
          carbohydratesG: 9,
          fatG: 5,
          fiberG: 5,
          sugarsG: 2,
          sodiumMg: 190,
        },
        allergens: ["Soy"],
      },
      {
        id: "combinado",
        name: "Nori sushi selection",
        category: "Mains",
        price: 78,
        image: "/images/nori-sushi-platter.jpg",
        nutrition: {
          serving: "16 pieces with sides",
          energyKcal: 650,
          proteinG: 30,
          carbohydratesG: 99,
          fatG: 15,
          fiberG: 4,
          sugarsG: 12,
          sodiumMg: 1250,
        },
        allergens: ["Fish", "Soy", "Wheat (gluten)"],
        description: "A chef-selected assortment of 16 sushi pieces.",
        details:
          "16 freshly prepared sushi pieces and salmon rolls. Served with ginger, wasabi and soy sauce. Contains fish, soy and wheat.",
      },
      {
        id: "salmao",
        name: "Grilled salmon",
        category: "Mains",
        price: 72,
        image: "/images/grilled-salmon-serving.jpg",
        nutrition: {
          serving: "1 plate",
          energyKcal: 440,
          proteinG: 37,
          carbohydratesG: 18,
          fatG: 24,
          fiberG: 4,
          sugarsG: 7,
          sodiumMg: 620,
        },
        allergens: ["Fish", "Soy"],
        description: "Grilled salmon with seasonal vegetables.",
        details:
          "Gently grilled salmon fillet with vegetables and house sauce on the side. Contains fish and soy.",
      },
      {
        id: "matcha-cheesecake",
        name: "Matcha cheesecake",
        category: "Desserts",
        price: 24,
        image: "/images/matcha-cheesecake.jpg",
        description: "Green tea cheesecake with a crisp biscuit base.",
        details: "Creamy green tea cheesecake on a crisp wheat biscuit base.",
        nutrition: {
          serving: "1 slice",
          energyKcal: 360,
          proteinG: 7,
          carbohydratesG: 34,
          fatG: 22,
          fiberG: 1,
          sugarsG: 24,
          sodiumMg: 240,
        },
        allergens: ["Milk", "Eggs", "Wheat (gluten)"],
      },
      {
        id: "sencha-green-tea",
        name: "Sencha green tea",
        category: "Drinks",
        price: 9,
        image: "/images/sencha-green-tea.jpg",
        description: "Warm, unsweetened Japanese green tea.",
        details: "A warm cup of Japanese sencha, served unsweetened.",
        nutrition: {
          serving: "180 mL",
          energyKcal: 2,
          proteinG: 0,
          carbohydratesG: 0,
          fatG: 0,
          fiberG: 0,
          sugarsG: 0,
          sodiumMg: 2,
        },
      },
    ],
  },
  // Fictional demo listing with an approximate neighborhood location.
  {
    slug: "the-fork-and-fig",
    name: "The Fork & Fig",
    cuisine: "Vegetable-forward bistro",
    cuisineCategories: ["mediterranean", "salads", "desserts"],
    location: "Academy Road, Winnipeg",
    locationAliases: ["River Heights"],
    areaCoordinates: {
      latitude: 49.874,
      longitude: -97.177,
    },
    description: "Seasonal vegetables, bright dressings and handmade desserts.",
    image: oliva.url,
    cover: table.url,
    dishes: [
      {
        id: "citrus-greens",
        name: "Citrus greens",
        category: "Starters",
        price: 25,
        image: salad.url,
        description: "Mixed greens with orange, shaved carrots and lemon vinaigrette.",
        details: "Mixed greens with orange, shaved carrots and lemon vinaigrette.",
        nutrition: {
          serving: "1 bowl",
          energyKcal: 145,
          proteinG: 3,
          carbohydratesG: 16,
          fatG: 8,
          fiberG: 4,
          sugarsG: 9,
          sodiumMg: 180,
        },
      },
      {
        id: "roasted-cauliflower-bowl",
        name: "Roasted cauliflower bowl",
        category: "Mains",
        price: 44,
        image: "/images/fork-fig-cauliflower.jpg",
        description: "Cauliflower, chickpeas and brown rice with lemon tahini.",
        details: "Roasted cauliflower, chickpeas and brown rice with greens and lemon tahini.",
        nutrition: {
          serving: "1 bowl",
          energyKcal: 490,
          proteinG: 16,
          carbohydratesG: 65,
          fatG: 19,
          fiberG: 12,
          sugarsG: 7,
          sodiumMg: 460,
        },
        allergens: ["Sesame"],
      },
      {
        id: "pear-oat-crumble",
        name: "Pear & oat crumble",
        category: "Desserts",
        price: 24,
        image: "/images/fork-fig-pear-crumble.jpg",
        description: "Tender baked pears with a crisp oat topping.",
        details: "Baked pears topped with a buttery oat and wheat crumble.",
        nutrition: {
          serving: "1 ramekin",
          energyKcal: 325,
          proteinG: 4,
          carbohydratesG: 50,
          fatG: 13,
          fiberG: 6,
          sugarsG: 27,
          sodiumMg: 125,
        },
        allergens: ["Milk", "Wheat (gluten)"],
      },
      {
        id: "sparkling-honey-lemonade",
        name: "Sparkling honey lemonade",
        category: "Drinks",
        price: 11,
        image: "/images/sparkling-honey-lemonade.jpg",
        description: "Fresh lemon, honey and sparkling water over ice.",
        details: "Sparkling water, fresh lemon juice and honey over ice.",
        nutrition: {
          serving: "250 mL",
          energyKcal: 85,
          proteinG: 0,
          carbohydratesG: 22,
          fatG: 0,
          fiberG: 0,
          sugarsG: 21,
          sodiumMg: 15,
        },
      },
    ],
  },
  // Fictional demo listing with an approximate neighborhood location.
  {
    slug: "ember-room",
    name: "Ember Room",
    cuisine: "Grill & seafood",
    cuisineCategories: ["seafood", "salads"],
    location: "Waterfront Drive, Winnipeg",
    locationAliases: ["Exchange District"],
    areaCoordinates: {
      latitude: 49.901,
      longitude: -97.133,
    },
    description: "Grilled seafood, crisp salads and bright herb sauces.",
    image: nori.url,
    cover: salmon.url,
    dishes: [
      {
        id: "herb-garden-salad",
        name: "Herb garden salad",
        category: "Starters",
        price: 24,
        image: salad.url,
        description: "Greens and sliced vegetables tossed with fresh herbs and lemon dressing.",
        details: "Greens and sliced vegetables tossed with fresh herbs and lemon dressing.",
        nutrition: {
          serving: "1 bowl",
          energyKcal: 125,
          proteinG: 3,
          carbohydratesG: 11,
          fatG: 8,
          fiberG: 3,
          sugarsG: 4,
          sodiumMg: 190,
        },
      },
      {
        id: "grilled-shrimp-skewers",
        name: "Grilled shrimp skewers",
        category: "Mains",
        price: 65,
        image: "/images/grilled-shrimp-skewers.jpg",
        description: "Grilled shrimp with charred lemon and herbs.",
        details: "Grilled shrimp skewers with charred lemon, herb oil and roast vegetables.",
        nutrition: {
          serving: "1 plate",
          energyKcal: 340,
          proteinG: 32,
          carbohydratesG: 17,
          fatG: 16,
          fiberG: 5,
          sugarsG: 6,
          sodiumMg: 560,
        },
        allergens: ["Crustaceans (shrimp)"],
      },
      {
        id: "after-dinner-espresso",
        name: "After-dinner espresso",
        category: "Drinks",
        price: 10,
        image: espresso.url,
        description: "A short espresso served unsweetened.",
        details: "A short espresso served unsweetened.",
        nutrition: {
          serving: "50 mL",
          energyKcal: 4,
          proteinG: 0,
          carbohydratesG: 1,
          fatG: 0,
          fiberG: 0,
          sugarsG: 0,
          sodiumMg: 6,
        },
      },
      {
        id: "grilled-peaches",
        name: "Grilled peaches",
        category: "Desserts",
        price: 23,
        image: "/images/grilled-peaches.jpg",
        description: "Charred peaches with a scoop of vanilla ice cream.",
        details: "Charred peach halves with vanilla ice cream.",
        nutrition: {
          serving: "1 plate",
          energyKcal: 230,
          proteinG: 3,
          carbohydratesG: 36,
          fatG: 9,
          fiberG: 3,
          sugarsG: 31,
          sodiumMg: 45,
        },
        allergens: ["Milk"],
      },
    ],
  },
  // Fictional demo listing with an approximate neighborhood location.
  {
    slug: "juniper-table",
    name: "Juniper Table",
    cuisine: "Coffee & baking",
    cuisineCategories: ["cafe", "desserts"],
    location: "Pembina Highway, Winnipeg",
    locationAliases: ["Fort Garry"],
    areaCoordinates: {
      latitude: 49.836,
      longitude: -97.151,
    },
    description: "An all-day coffee counter with house baking and simple plates.",
    image: aurora.url,
    cover: "/images/coffee.jpg",
    dishes: [
      {
        id: "lime-avocado",
        name: "Lime avocado",
        category: "Starters",
        price: 18,
        image: avocado.url,
        description: "Half an avocado served with lime and a pinch of sea salt.",
        details: "Half an avocado served with lime and a pinch of sea salt.",
        nutrition: {
          serving: "½ avocado",
          energyKcal: 120,
          proteinG: 2,
          carbohydratesG: 6,
          fatG: 11,
          fiberG: 5,
          sugarsG: 1,
          sodiumMg: 120,
        },
      },
      {
        id: "chocolate-layer-cake",
        name: "Chocolate layer cake",
        category: "Desserts",
        price: 25,
        image: cake.url,
        description: "Chocolate sponge layered with whipped cocoa frosting.",
        details: "Chocolate sponge layered with whipped cocoa frosting.",
        nutrition: {
          serving: "1 slice",
          energyKcal: 410,
          proteinG: 6,
          carbohydratesG: 54,
          fatG: 19,
          fiberG: 3,
          sugarsG: 38,
          sodiumMg: 290,
        },
        allergens: ["Milk", "Eggs", "Wheat (gluten)"],
      },
      {
        id: "house-cappuccino",
        name: "House cappuccino",
        category: "Drinks",
        price: 15,
        image: cappuccino.url,
        description: "Double espresso topped with steamed whole milk.",
        details: "Double espresso topped with steamed whole milk.",
        nutrition: {
          serving: "180 mL",
          energyKcal: 90,
          proteinG: 5,
          carbohydratesG: 7,
          fatG: 5,
          fiberG: 0,
          sugarsG: 7,
          sodiumMg: 65,
        },
        allergens: ["Milk"],
      },
      {
        id: "ham-swiss-croissant",
        name: "Ham & Swiss croissant",
        category: "Mains",
        price: 35,
        image: "/images/ham-swiss-croissant.jpg",
        description: "Buttery croissant, ham, Swiss cheese and Dijon.",
        details: "A toasted butter croissant filled with ham, Swiss cheese and Dijon mustard.",
        nutrition: {
          serving: "1 croissant",
          energyKcal: 460,
          proteinG: 21,
          carbohydratesG: 34,
          fatG: 27,
          fiberG: 2,
          sugarsG: 5,
          sodiumMg: 920,
        },
        allergens: ["Milk", "Wheat (gluten)", "Mustard"],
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
