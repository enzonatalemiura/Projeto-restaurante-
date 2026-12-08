import { useState } from "react";
import { Box, ChevronDown, ImageIcon, Info } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DishViewer } from "@/components/dish-viewer";
import { formatPrice, type Dish } from "@/lib/menu-data";

export function DishDetail({
  dish,
  restaurantName,
  start3d,
  onClose,
}: {
  dish: Dish;
  restaurantName: string;
  start3d: boolean;
  onClose: () => void;
}) {
  const [mode, setMode] = useState(start3d && dish.modelGlb ? "3d" : "photo");
  const { nutrition, allergens } = dish;
  const nutrients = nutrition
    ? [
        ["Energy", `${nutrition.energyKcal} kcal`],
        ["Protein", `${nutrition.proteinG} g`],
        ["Carbohydrates", `${nutrition.carbohydratesG} g`],
        ["Fat", `${nutrition.fatG} g`],
        ["Fiber", `${nutrition.fiberG} g`],
        ["Sugars", `${nutrition.sugarsG} g`],
        ["Sodium", `${nutrition.sodiumMg} mg`],
      ]
    : [];
  return (
    <Dialog defaultOpen>
      <DialogContent className="detail-dialog" onCloseAutoFocus={onClose}>
        <p className="eyebrow">{restaurantName}</p>
        <DialogTitle>{dish.name}</DialogTitle>
        <DialogDescription>
          {dish.category} · Serves one · {formatPrice(dish.price)}
        </DialogDescription>
        <div className="detail-modes" role="group" aria-label="Dish view">
          <button aria-pressed={mode === "photo"} onClick={() => setMode("photo")}>
            <ImageIcon size={16} />
            Photo
          </button>
          <button aria-pressed={mode === "details"} onClick={() => setMode("details")}>
            <Info size={16} />
            Details
          </button>
          {dish.modelGlb && (
            <button aria-pressed={mode === "3d"} onClick={() => setMode("3d")}>
              <Box size={16} />
              3D view
            </button>
          )}
        </div>
        <div className="detail-content" key={mode}>
          {mode === "photo" ? (
            <img className="detail-photo" src={dish.image} alt={dish.name} />
          ) : mode === "details" ? (
            <div className="dish-information">
              <p className="dish-intro">{dish.description}</p>
              <div className="dish-allergens">
                <h3>Gluten & allergens</h3>
                <p>
                  {allergens?.length ? allergens.join(", ") : "Allergen information unavailable."}
                </p>
                <small>Allergen amounts and cross-contact information are unavailable.</small>
              </div>
              <details className="dish-nutrition">
                <summary>
                  Nutrition per serving
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                {nutrition ? (
                  <>
                    <small>{nutrition.serving} · Illustrative demo values</small>
                    <dl className="dish-nutrients">
                      {nutrients.map(([label, amount]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{amount}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                ) : (
                  <p>Nutrition values unavailable.</p>
                )}
              </details>
            </div>
          ) : (
            <DishViewer dish={dish} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
