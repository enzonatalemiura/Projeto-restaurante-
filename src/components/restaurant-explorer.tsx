import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

export function RestaurantExplorer() {
  return (
    <Link to="/restaurants" className="explore-all" preload="intent">
      Explore all restaurants
      <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  );
}
