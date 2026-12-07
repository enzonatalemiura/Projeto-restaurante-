import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CuisineFilters } from "@/components/cuisine-filters";

afterEach(cleanup);

it("drags the category strip without selecting a category and preserves keyboard selection", () => {
  const onChange = vi.fn();
  render(<CuisineFilters value="all" onChange={onChange} />);
  const strip = screen.getByRole("group", { name: "Filter by cuisine" });
  let captured = false;
  Object.defineProperties(strip, {
    setPointerCapture: {
      value: () => {
        captured = true;
      },
    },
    hasPointerCapture: { value: () => captured },
    releasePointerCapture: {
      value: () => {
        captured = false;
      },
    },
  });
  function pointer(type: string, x: number) {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: x });
    Object.defineProperties(event, {
      pointerType: { value: "mouse" },
      pointerId: { value: 1 },
    });
    fireEvent(strip, event);
  }
  pointer("pointerdown", 200);
  pointer("pointermove", 100);
  expect(strip.scrollLeft).toBe(100);
  pointer("pointerup", 100);
  const pasta = screen.getByRole("button", { name: "Pasta" });
  fireEvent.click(pasta, { detail: 1 });
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.click(pasta, { detail: 0 });
  expect(onChange).toHaveBeenCalledWith("pasta");
  onChange.mockClear();
  pointer("pointerdown", 100);
  pointer("pointerup", 100);
  fireEvent.click(screen.getByRole("button", { name: "Desserts" }), { detail: 1 });
  expect(onChange).toHaveBeenCalledWith("desserts");
});
