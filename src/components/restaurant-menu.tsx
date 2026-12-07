import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  ChevronLeft,
  ChevronRight,
  QrCode,
  Search,
  SearchX,
  Download,
  Heart,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { MenuShell } from "@/components/menu-shell";
import { DishDetail } from "@/components/dish-detail";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { categories, filterDishes, formatPrice, type Dish, type Restaurant } from "@/lib/menu-data";

export function RestaurantMenu({ restaurant }: { restaurant: Restaurant }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [page, setPage] = useState(0);
  const [selection, setSelection] = useState<{ dish: Dish; start3d: boolean } | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [origin, setOrigin] = useState("");
  const qr = useRef<HTMLDivElement>(null);
  const storageKey = `biteview:favorites:v1:${restaurant.slug}`;
  useEffect(() => {
    setOrigin(window.location.origin);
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
  const currentPage = Math.min(page, Math.max(0, filtered.length - 1));
  const dish = filtered[currentPage];
  const url = `${origin}/r/${restaurant.slug}`;
  function downloadQR() {
    const svg = qr.current?.querySelector("svg");
    if (!svg) return;
    const objectUrl = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }),
    );
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `biteview-${restaurant.slug}.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
  return (
    <MenuShell>
      <main id="main" className="menu-screen">
        <div className="menu-topbar">
          <Link to="/" className="text-link">
            <ArrowLeft size={16} />
            Restaurants
          </Link>
          <button
            className="icon-button"
            onClick={() => setQrOpen(true)}
            aria-label="Open menu QR code"
          >
            <QrCode size={20} />
          </button>
        </div>
        <div className="menu-heading">
          <div>
            <span className="eyebrow">{restaurant.cuisine}</span>
            <h1>{restaurant.name}</h1>
          </div>
          <span className="menu-location">{restaurant.location}</span>
        </div>
        <div className="menu-controls">
          <div className="menu-search">
            <Search size={17} />
            <input
              aria-label="Search dishes"
              placeholder="Search dishes…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(0);
              }}
            />
          </div>
          <select
            aria-label="Dish category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(0);
            }}
          >
            {["All", ...categories].map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All dishes" : c}
              </option>
            ))}
          </select>
          <button
            className="icon-button saved-filter"
            aria-label="Saved dishes"
            aria-pressed={onlyFavorites}
            onClick={() => {
              setOnlyFavorites((v) => !v);
              setPage(0);
            }}
          >
            <Heart size={18} fill={onlyFavorites ? "currentColor" : "none"} />
          </button>
        </div>
        {dish ? (
          <article className="dish-stage" key={dish.id}>
            <div className="dish-image-wrap">
              <button
                className="dish-image-button"
                aria-label={`View details of ${dish.name}`}
                onClick={() => setSelection({ dish, start3d: false })}
              >
                <img src={dish.image} alt={dish.name} className="dish-photo" />
              </button>
              <button
                className="favorite-button icon-button"
                aria-label={`${favorites.includes(dish.id) ? "Unsave" : "Save"} ${dish.name}`}
                aria-pressed={favorites.includes(dish.id)}
                onClick={() => toggleFavorite(dish.id)}
              >
                <Heart size={19} fill={favorites.includes(dish.id) ? "currentColor" : "none"} />
              </button>
              {dish.modelGlb && (
                <span className="model-badge">
                  <Box size={13} />
                  3D available
                </span>
              )}
            </div>
            <div className="dish-summary">
              <span className="eyebrow">{dish.category}</span>
              <div className="dish-title">
                <h2>{dish.name}</h2>
                <strong>{formatPrice(dish.price)}</strong>
              </div>
              <p>{dish.description}</p>
              <button
                className="dish-action"
                onClick={() => setSelection({ dish, start3d: !!dish.modelGlb })}
              >
                {dish.modelGlb ? (
                  <>
                    <Box size={16} />
                    Explore in 3D
                  </>
                ) : (
                  <>
                    Ingredients & details <ArrowUpRight size={16} />
                  </>
                )}
              </button>
            </div>
          </article>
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
                setPage(0);
              }}
            >
              Reset filters
            </Button>
          </div>
        )}
        <nav className="dish-pagination" aria-label="Browse dishes">
          <button
            className="icon-button"
            aria-label="Previous dish"
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
          >
            <ChevronLeft size={20} />
          </button>
          <span role="status">{dish ? `${currentPage + 1} / ${filtered.length}` : "0 dishes"}</span>
          <button
            className="icon-button"
            aria-label="Next dish"
            disabled={currentPage >= filtered.length - 1}
            onClick={() => setPage(currentPage + 1)}
          >
            <ChevronRight size={20} />
          </button>
        </nav>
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
      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="qr-dialog">
          <DialogTitle>{restaurant.name}</DialogTitle>
          <DialogDescription>Scan to explore this menu.</DialogDescription>
          <div className="qr-code" ref={qr}>
            {origin && <QRCodeSVG value={url} size={200} level="M" />}
          </div>
          <p className="qr-url">{url}</p>
          <Button onClick={downloadQR}>
            <Download />
            Download QR code
          </Button>
        </DialogContent>
      </Dialog>
    </MenuShell>
  );
}
