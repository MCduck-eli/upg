import assert from "node:assert/strict";
import { test } from "node:test";
import { addToCart, cartCount, removeFromCart } from "../lib/cart.ts";
import { formatUzs } from "../lib/format.ts";

test("adding the same item twice increases its quantity", () => {
  const cart = addToCart(addToCart({}, "gpu"), "gpu");
  assert.deepEqual(cart, { gpu: 2 });
  assert.equal(cartCount(cart), 2);
});

test("removing the last unit drops the line", () => {
  assert.deepEqual(removeFromCart({ gpu: 1, cpu: 2 }, "gpu"), { cpu: 2 });
});

test("removing an item that is not in the cart is a no-op", () => {
  assert.deepEqual(removeFromCart({ cpu: 1 }, "gpu"), { cpu: 1 });
});

test("prices are grouped by thousands", () => {
  assert.equal(formatUzs(3450000), "3\u00a0450\u00a0000\u00a0so‘m");
  assert.equal(formatUzs(900), "900\u00a0so‘m");
});
