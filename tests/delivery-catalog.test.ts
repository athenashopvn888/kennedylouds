import assert from "node:assert/strict";
import test from "node:test";
import {
  DELIVERY_STORE_ID,
  getDeliveryCatalog,
  resetDeliveryCatalogCache,
  resolveDeliveryCatalog,
  type DeliveryMenu,
  type DeliveryProduct,
} from "../app/lib/deliveryCatalog.ts";

function product(id: string): DeliveryProduct {
  return {
    publicProductId: id,
    name: `Flower ${id}`,
    tier: "Exotics",
    category: "Hybrid",
    strain: "Hybrid",
    thc: "20%",
    effects: ["Happy"],
    description: null,
    images: [],
    priceOptions: [{ key: "weight_28g", label: "28g", price: 100 }],
  };
}

function catalog(count: number, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    ok: true,
    storeId: DELIVERY_STORE_ID,
    versionId: "fl-20261125000032-203af103",
    importedAt: "2026-11-25T00:00:13.239Z",
    products: Array.from({ length: count }, (_, index) => product(`p${index + 1}`)),
    ...extra,
  };
}

function snapshot(name = "Shipped snapshot flower"): DeliveryMenu {
  const item = product("snapshot");
  item.name = name;
  return { products: [item], importedAt: "2026-07-28T06:16:25.622Z" };
}

test("a 49-product same-store catalog is the menu, and a failed fetch keeps the last good menu", async () => {
  const shipped = snapshot();
  const live = resolveDeliveryCatalog({ status: 200, data: catalog(49), storeId: DELIVERY_STORE_ID, saved: null, snapshot: shipped });
  assert.equal(live.menu.products.length, 49);
  assert.equal(live.menu.importedAt, "2026-11-25T00:00:13.239Z");
  assert.equal(live.saved?.products.length, 49);

  const failed = resolveDeliveryCatalog({ status: 500, data: { ok: false, storeId: DELIVERY_STORE_ID }, storeId: DELIVERY_STORE_ID, saved: live.saved, snapshot: shipped });
  assert.equal(failed.menu.products.length, 49);
  assert.equal(failed.menu.products[0]?.publicProductId, "p1");
  assert.equal(failed.saved, live.saved);

  const wrongStore = resolveDeliveryCatalog({
    status: 200,
    data: { ok: true, storeId: "OTHER", products: [product("other-store")] },
    storeId: DELIVERY_STORE_ID,
    saved: live.saved,
    snapshot: shipped,
  });
  assert.equal(wrongStore.menu.products.length, 49);
  assert.ok(wrongStore.menu.products.every((item) => item.publicProductId !== "other-store"));

  const empty = resolveDeliveryCatalog({ status: 200, data: catalog(0), storeId: DELIVERY_STORE_ID, saved: null, snapshot: shipped });
  assert.equal(empty.menu.products[0]?.publicProductId, "snapshot");
  assert.equal(empty.saved, null);

  resetDeliveryCatalogCache();
  const fetched = await getDeliveryCatalog(shipped, async () => Response.json(catalog(49)));
  assert.equal(fetched.products.length, 49);
  const afterFailure = await getDeliveryCatalog(shipped, async () => {
    throw new Error("catalog fetch failed");
  });
  assert.equal(afterFailure.products.length, 49);
  assert.equal(afterFailure.products[0]?.publicProductId, "p1");

  resetDeliveryCatalogCache();
  const cold = await getDeliveryCatalog(shipped, async () => {
    throw new Error("catalog fetch failed");
  });
  assert.equal(cold.products.length, 1);
  assert.equal(cold.products[0]?.name, "Shipped snapshot flower");
});
