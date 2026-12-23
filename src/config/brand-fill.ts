import { brand } from "@/config/brand";

/** Replace `{brand}` in copy with the product name from the brand file. */
export function fillBrand<T>(value: T): T {
  if (typeof value === "string") return value.replaceAll("{brand}", brand.name) as T;
  if (typeof value === "function") {
    const fn = value as (...args: never[]) => unknown;
    return ((...args: never[]) => fillBrand(fn(...args))) as T;
  }
  if (Array.isArray(value)) return value.map((item) => fillBrand(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillBrand(v)])) as T;
  }
  return value;
}
