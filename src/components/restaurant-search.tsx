import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { searchRestaurants, type Restaurant } from "@/lib/menu-data";

export function RestaurantSearch({ onSelect }: { onSelect: (restaurant: Restaurant) => void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const results = searchRestaurants(query);

  useEffect(() => {
    if (open && active >= 0) {
      document.getElementById(`${id}-${active}`)?.scrollIntoView?.({ block: "nearest" });
    }
  }, [active, id, open]);

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((value) =>
        results.length
          ? value < 0
            ? event.key === "ArrowDown"
              ? 0
              : results.length - 1
            : (value + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length
          : -1,
      );
    }
    if (event.key === "Enter" && open && results.length) {
      event.preventDefault();
      const restaurant = results[active < 0 ? 0 : active];
      if (restaurant) onSelect(restaurant);
    }
  }
  return (
    <div
      className="restaurant-search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <div className="search-box">
        <Search size={21} aria-hidden="true" />
        <input
          ref={input}
          role="combobox"
          aria-label="Find a restaurant"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}-results`}
          aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder="Find a restaurant…"
          value={query}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
        />
        {query && (
          <button
            className="icon-button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              setActive(-1);
              setOpen(true);
              input.current?.focus();
            }}
          >
            <X size={18} />
          </button>
        )}
      </div>
      {open && (
        <div className="suggestions-panel">
          <p className="suggestions-label">
            {query.trim() ? "MATCHING RESTAURANTS" : "EXPLORE A RESTAURANT"}
          </p>
          <ul id={`${id}-results`} role="listbox" aria-label="Restaurant suggestions">
            {results.map((restaurant, index) => (
              <li
                key={restaurant.slug}
                id={`${id}-${index}`}
                role="option"
                aria-selected={active === index}
                className={`suggestion ${active === index ? "is-active" : ""}`}
                onPointerDown={(event) => event.preventDefault()}
                onPointerMove={() => setActive(index)}
                onClick={() => onSelect(restaurant)}
              >
                <img src={restaurant.image} alt="" />
                <span>
                  <strong>{restaurant.name}</strong>
                  <small>{restaurant.cuisine}</small>
                </span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </li>
            ))}
          </ul>
          {results.length === 0 && (
            <div className="no-suggestions">
              <strong>No restaurants found.</strong>
              <span>Try a different name, like “Nori”.</span>
            </div>
          )}
        </div>
      )}
      <span className="sr-only" role="status">
        {open ? `${results.length} restaurant${results.length === 1 ? "" : "s"} found.` : ""}
      </span>
    </div>
  );
}
