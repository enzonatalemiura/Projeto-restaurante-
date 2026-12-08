import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Box, Search, SearchX, Heart } from "lucide-react";
import { MenuShell } from "@/components/menu-shell";
import { DishDetail } from "@/components/dish-detail";
import { Button } from "@/components/ui/button";
import {
  categories,
  filterDishes,
  formatPrice,
  type Dish,
  type Restaurant,
} from "@/lib/menu-data";

export function RestaurantMenu({ restaurant }: { restaurant: Restaurant }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selection, setSelection] = useState<{ dish: Dish; start3d: boolean } | null>(null);
  const storageKey = `biteview:favorites:v1:${restaurant.slug}`;
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(saved))
        setFavorites(saved.filter((id): id is string => typeof id === "string"));
    } catch {
      /* Favorites remain available for this visit if storage is blocked. */
    }
  }, [storageKey]);
  function toggleFavorite(id: string) {
    const next = favorites.includes(id)
      ? favorites.filter((value) => value !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Storage is optional. */
    }
  }
  const filtered = filterDishes(restaurant.dishes, query, category).filter(
    (d) => !onlyFavorites || favorites.includes(d.id),
  );
  const results = useRef<HTMLDivElement>(null);
  return (
    <MenuShell>
      <main id="main" className="restaurant-menu">
        <div className="restaurant-menu-topbar">
          <Link
            to="/restaurants"
            className="directory-back"
            preload="intent"
            aria-label="Back to restaurants"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
        </div>
        <header className="restaurant-menu-heading">
          <span className="eyebrow">{restaurant.cuisine}</span>
          <h1>{restaurant.name}</h1>
          <p>{restaurant.location}</p>
        </header>
        <div className="restaurant-menu-tools">
          <div className="menu-search">
            <Search size={17} />
            <input
              aria-label="Search dishes"
              placeholder="Search this menu…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <button
            className="menu-saved-button"
            aria-label="Saved dishes"
            aria-pressed={onlyFavorites}
            onClick={() => setOnlyFavorites((value) => !value)}
          >
            <Heart size={16} fill={onlyFavorites ? "currentColor" : "none"} />
            Saved
          </button>
        </div>
        <div className="menu-categories" role="group" aria-label="Dish category">
          {(["All", ...categories] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={(event) => {
                setCategory(value);
                results.current?.scrollTo?.({ top: 0 });
                event.currentTarget.scrollIntoView?.({ block: "nearest", inline: "nearest" });
              }}
            >
              {value === "All" ? "Full menu" : value === "Mains" ? "Main courses" : value}
            </button>
          ))}
        </div>
        <div className="menu-results" ref={results}>
          <span className="sr-only" role="status">
            {filtered.length} {filtered.length === 1 ? "dish" : "dishes"}
          </span>
          {filtered.length ? (
            categories.map((section) => {
              const dishes = filtered.filter((dish) => dish.category === section);
              if (!dishes.length) return null;
              return (
                <section
                  className="menu-section"
                  key={section}
                  aria-labelledby={`section-${section}`}
                >
                  <h2 id={`section-${section}`}>
                    {section === "Mains" ? "Main courses" : section}
                  </h2>
                  <div className="menu-dish-list">
                    {dishes.map((dish) => (
                      <article className="menu-dish" key={dish.id}>
                        <button
                          className="menu-dish-details"
                          aria-label={`View details of ${dish.name}`}
                          onClick={() => setSelection({ dish, start3d: false })}
                        >
                          <img src={dish.image} alt="" loading="lazy" />
                          <span className="menu-dish-copy">
                            <h3>{dish.name}</h3>
                            <span className="menu-dish-description">{dish.description}</span>
                            <strong>{formatPrice(dish.price)}</strong>
                          </span>
                        </button>
                        <div className="menu-dish-actions">
                          <button
                            className="icon-button"
                            aria-label={`${favorites.includes(dish.id) ? "Unsave" : "Save"} ${dish.name}`}
                            aria-pressed={favorites.includes(dish.id)}
                            onClick={() => toggleFavorite(dish.id)}
                          >
                            <Heart
                              size={17}
                              fill={favorites.includes(dish.id) ? "currentColor" : "none"}
                            />
                          </button>
                          {dish.modelGlb && (
                            <button
                              className="menu-dish-3d"
                              aria-label={`Explore ${dish.name} in 3D`}
                              onClick={() => setSelection({ dish, start3d: true })}
                            >
                              <Box size={14} /> 3D
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })
          ) : (
            <div className="empty-state">
              <SearchX size={28} />
              <h2>{onlyFavorites ? "No saved dishes found" : "No dishes found"}</h2>
              <p>Try another search or category.</p>
              <Button
                variant="subtle"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                  setOnlyFavorites(false);
                }}
              >
                Reset filters
              </Button>
            </div>
          )}
        </div>
      </main>
      {selection && (
        <DishDetail
          key={selection.dish.id}
          dish={selection.dish}
          start3d={selection.start3d}
          restaurantName={restaurant.name}
          onClose={() => setSelection(null)}
        />
      )}
    </MenuShell>
  );
}
