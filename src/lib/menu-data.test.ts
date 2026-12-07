import { describe, expect, it } from "vitest";
import { categories, filterDishes, getRestaurant, restaurants } from "./menu-data";

describe("Cardápios de demonstração", () => {
  it("oferece pelo menos três restaurantes sem login", () => {
    expect(restaurants.length).toBeGreaterThanOrEqual(3);
    expect(getRestaurant("cafe-aurora")?.name).toBe("Café Aurora");
  });
  it("organiza os pratos em Starters, Mains, Desserts e Drinks", () => {
    expect(categories).toEqual(["Starters", "Mains", "Desserts", "Drinks"]);
    for (const restaurant of restaurants)
      for (const category of categories)
        expect(restaurant.dishes.some((d) => d.category === category)).toBe(true);
  });
  it("busca pelo nome sem diferenciar acentos ou maiúsculas", () => {
    const restaurant = getRestaurant("cafe-aurora");
    if (!restaurant) throw new Error("Missing fixture");
    expect(filterDishes(restaurant.dishes, " SALMON ", "All").map((d) => d.id)).toEqual(["salmao"]);
  });
  it("combina busca por nome e filtro por categoria", () => {
    const restaurant = getRestaurant("cafe-aurora");
    if (!restaurant) throw new Error("Missing fixture");
    expect(filterDishes(restaurant.dishes, "chocolate", "Desserts").map((d) => d.id)).toEqual([
      "bolo",
    ]);
    expect(filterDishes(restaurant.dishes, "chocolate", "Drinks")).toHaveLength(0);
  });
  it("não oferece modelos falsos para pratos sem GLB", () => {
    const restaurant = getRestaurant("cafe-aurora");
    const avocado = restaurant?.dishes.find((d) => d.id === "abacate");
    const cake = restaurant?.dishes.find((d) => d.id === "bolo");
    expect(avocado?.modelGlb).toMatch(/avocado\.glb$/);
    expect(cake?.modelGlb).toBeUndefined();
  });
  it("retorna ausência para uma URL de restaurante desconhecido", () => {
    expect(getRestaurant("inexistente")).toBeUndefined();
  });
});
