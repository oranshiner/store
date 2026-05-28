// LEGO themes. `prefix` is the required start of a BrickLink minifig item id
// for that theme (e.g. Ninjago ids look like njo0001, njo0109).
export const CATEGORIES = {
  ninjago: { name: "Ninjago", prefix: "njo" },
  "super-heroes": { name: "Super Heroes", prefix: "sh" },
  "star-wars": { name: "Star Wars", prefix: "sw" },
  city: { name: "City", prefix: "cty" },
} as const;

export type CategorySlug = keyof typeof CATEGORIES;

export function isCategorySlug(slug: string): slug is CategorySlug {
  return slug in CATEGORIES;
}

// A valid item id is the theme prefix followed by exactly 4 digits,
// e.g. for Ninjago: njo0001, njo0109. Item ids are stored lowercase.
export function itemIdPattern(prefix: string): RegExp {
  return new RegExp(`^${prefix}\\d{4}$`);
}

export function validateItemId(
  slug: CategorySlug,
  rawItemId: string,
): { ok: true; itemId: string } | { ok: false; error: string } {
  const { prefix } = CATEGORIES[slug];
  const itemId = rawItemId.trim().toLowerCase();

  if (!itemIdPattern(prefix).test(itemId)) {
    return {
      ok: false,
      error: `Item id must be "${prefix}" followed by 4 digits (e.g. ${prefix}0001).`,
    };
  }
  return { ok: true, itemId };
}

// BrickLink minifigure image for a given item id.
export function bricklinkImageUrl(itemId: string): string {
  return `https://img.bricklink.com/ItemImage/MN/0/${itemId}.png`;
}
