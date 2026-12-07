import { useId, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Search, X, LocateFixed } from "lucide-react";
import { restaurants, normalizeSearch, type CuisineFilter } from "@/lib/menu-data";

import { LocationSearch } from "@/components/location-search";
import { CuisineFilters } from "@/components/cuisine-filters";
import { useDeviceLocation } from "@/components/use-device-location";
import { distanceKm, formatAreaDistance, matchesRestaurantArea } from "@/lib/restaurant-location";

const DEFAULT_RADIUS_KM = 25;

export function RestaurantDirectory() {
  const [query, setQuery] = useState("");
  const [cuisine, setCuisine] = useState<CuisineFilter>("all");
  const [area, setArea] = useState("");
  const [showLocation, setShowLocation] = useState(false);
  const locationFieldId = useId();
  const location = useDeviceLocation();
  const normalized = normalizeSearch(query);
  const results = restaurants
    .map((restaurant) => ({
      restaurant,
      distance: location.position
        ? distanceKm(location.position, restaurant.areaCoordinates)
        : null,
    }))
    .filter(
      ({ restaurant, distance }) =>
        (cuisine === "all" || restaurant.cuisineCategories.includes(cuisine)) &&
        matchesRestaurantArea(restaurant.location, restaurant.locationAliases, area) &&
        (distance === null || distance <= DEFAULT_RADIUS_KM) &&
        normalizeSearch(`${restaurant.name} ${restaurant.cuisine} ${restaurant.location}`).includes(
          normalized,
        ),
    )
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  return (
    <div className="directory-page">
      <a href="#restaurant-directory" className="skip-link">
        Skip to restaurants
      </a>
      <div className="directory-paper">
        <header className="directory-header">
          <Link to="/" className="directory-back" preload="intent" aria-label="Back to home">
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
          <span className="directory-wordmark">BiteView</span>
        </header>
        <main id="restaurant-directory" className="directory-main">
          <div className="directory-title">
            <h1>Restaurants</h1>
            <p>Explore Winnipeg menus. See your next meal in 3D.</p>
          </div>
          <div className="directory-tools">
            <div className="directory-search-row">
              <div className="directory-search" role="search">
                <Search size={18} aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Search restaurants"
                  placeholder="Search restaurants…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query && (
                  <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="directory-nearby"
                aria-expanded={showLocation}
                aria-controls={locationFieldId}
                aria-pressed={Boolean(location.position)}
                onClick={() => {
                  if (showLocation) {
                    setShowLocation(false);
                    if (location.pending) location.clear();
                    return;
                  }
                  setShowLocation(true);
                  if (!location.position && !area) location.request();
                }}
              >
                <LocateFixed size={16} aria-hidden="true" />
                {location.pending ? "Locating…" : "Near me"}
              </button>
            </div>
            {showLocation && (
              <div className="directory-location-row" id={locationFieldId}>
                <LocationSearch
                  value={area}
                  deviceLocationActive={Boolean(location.position)}
                  deviceLocationName={location.locationName}
                  onChange={(value) => {
                    setArea(value);
                    location.clear();
                  }}
                />
              </div>
            )}
            {showLocation && location.error && (
              <p className="directory-location-note" role="status">
                {location.error}{" "}
                <a href="/restaurants" target="_blank" rel="noreferrer">
                  Open in a new tab
                </a>
              </p>
            )}
            <CuisineFilters value={cuisine} onChange={setCuisine} />
          </div>
          <nav aria-label="All restaurants" className="directory-restaurants">
            <ol>
              {results.map(({ restaurant, distance }, index) => (
                <li key={restaurant.slug}>
                  <Link
                    to="/r/$slug"
                    params={{ slug: restaurant.slug }}
                    className="directory-entry"
                    aria-label={`View ${restaurant.name} menu`}
                  >
                    <span className="directory-number" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="directory-entry-copy">
                      <p className="directory-cuisine">{restaurant.cuisine}</p>
                      <div className="directory-name-line">
                        <h2>{restaurant.name}</h2>
                        <span className="directory-leader" aria-hidden="true" />
                        <ArrowUpRight size={20} strokeWidth={1.3} aria-hidden="true" />
                      </div>
                      <p className="directory-description">{restaurant.description}</p>
                      <div className="directory-entry-footer">
                        <span>{restaurant.location}</span>
                        {distance !== null && <span>{formatAreaDistance(distance)}</span>}
                        <span className="directory-view-menu">View menu</span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          {results.length === 0 && (
            <div className="directory-empty">
              <h2>No restaurants found</h2>
              <p>Try another restaurant, street or cuisine in Winnipeg.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCuisine("all");
                  setArea("");
                  setShowLocation(false);
                  location.clear();
                }}
              >
                Show all restaurants
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
