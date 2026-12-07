import { useState } from "react";
import { Box, ImageIcon, Info } from "lucide-react";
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
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="detail-dialog">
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
            <div className="ingredients">
              <span className="eyebrow">A CLOSER LOOK</span>
              <p>{dish.details}</p>
              <small>Illustrative photo. Demo menu.</small>
            </div>
          ) : (
            <DishViewer dish={dish} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
