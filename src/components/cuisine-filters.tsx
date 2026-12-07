import { useRef, type PointerEvent } from "react";
import { cuisineFilters, type CuisineFilter } from "@/lib/menu-data";

export function CuisineFilters({
  value,
  onChange,
}: {
  value: CuisineFilter;
  onChange: (value: CuisineFilter) => void;
}) {
  const drag = useRef<{ x: number; scrollLeft: number } | null>(null);
  const suppressClick = useRef(false);

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    drag.current = null;
    delete event.currentTarget.dataset["dragging"];
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <div
      className="directory-filters"
      role="group"
      aria-label="Filter by cuisine"
      onPointerDown={(event) => {
        suppressClick.current = false;
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        drag.current = { x: event.clientX, scrollLeft: event.currentTarget.scrollLeft };
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        const distance = event.clientX - drag.current.x;
        if (!suppressClick.current && Math.abs(distance) < 6) return;
        suppressClick.current = true;
        event.currentTarget.dataset["dragging"] = "true";
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.scrollLeft = drag.current.scrollLeft - distance;
        event.preventDefault();
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
      onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) drag.current = null;
      }}
      onClickCapture={(event) => {
        if (suppressClick.current && event.detail !== 0) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      {cuisineFilters.map((filter) => (
        <button
          key={filter.id}
          type="button"
          aria-pressed={value === filter.id}
          onClick={() => onChange(filter.id)}
        >
          <span className="cuisine-illustration" aria-hidden="true">
            <img src={filter.illustration} alt="" width={56} height={56} draggable={false} />
          </span>
          <span>{filter.name}</span>
        </button>
      ))}
    </div>
  );
}
