import hero from "@/assets/hero.jpg";
import burger from "@/assets/burger.jpg";
import kottu from "@/assets/kottu.jpg";
import coffee from "@/assets/coffee.jpg";
import latte from "@/assets/latte.jpg";
import tea from "@/assets/tea.jpg";
import juice from "@/assets/juice.jpg";
import dessert from "@/assets/dessert.jpg";
import snack from "@/assets/snack.jpg";
import breakfast from "@/assets/breakfast.jpg";
import platter from "@/assets/platter.jpg";
import interior from "@/assets/interior.jpg";
import outdoor from "@/assets/outdoor.jpg";
import customers from "@/assets/customers.jpg";

export const localImages: Record<string, string> = {
  hero,
  burger,
  kottu,
  coffee,
  latte,
  tea,
  juice,
  dessert,
  snack,
  breakfast,
  platter,
  interior,
  outdoor,
  customers,
};

/** Resolves a stored image value: a local key, a URL, or nothing. */
export function resolveImage(value?: string | null, fallback = interior): string {
  if (!value) return fallback;
  if (localImages[value]) return localImages[value];
  if (/^(https?:)?\/\//.test(value) || value.startsWith("/")) return value;
  return fallback;
}

export { hero, interior, outdoor, customers, coffee, dessert, burger, kottu, platter };