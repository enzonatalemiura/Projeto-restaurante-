import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ExperienceIntro } from "@/components/experience-intro";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("shows the complete headline immediately and keeps it fixed", () => {
  vi.useFakeTimers();
  render(<ExperienceIntro />);
  const headline = screen.getByRole("heading", {
    name: "Meet your meal. Before it arrives.",
  });
  expect(headline).toBeVisible();
  act(() => vi.advanceTimersByTime(30000));
  expect(headline).toHaveTextContent("Meet your meal. Before it arrives.");
  expect(vi.getTimerCount()).toBe(0);
});
