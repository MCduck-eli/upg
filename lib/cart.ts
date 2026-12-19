export type Cart<Id extends string> = Partial<Record<Id, number>>;

export function addToCart<Id extends string>(cart: Cart<Id>, id: Id): Cart<Id> {
  return { ...cart, [id]: (cart[id] ?? 0) + 1 };
}

/** Removes one unit; the line disappears once its quantity reaches zero. */
export function removeFromCart<Id extends string>(
  cart: Cart<Id>,
  id: Id,
): Cart<Id> {
  const quantity = (cart[id] ?? 0) - 1;
  const next = { ...cart };
  if (quantity > 0) next[id] = quantity;
  else delete next[id];
  return next;
}

export function cartCount<Id extends string>(cart: Cart<Id>): number {
  return Object.values<number | undefined>(cart).reduce<number>(
    (sum, quantity) => sum + (quantity ?? 0),
    0,
  );
}
