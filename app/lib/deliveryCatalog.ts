/**
 * Kennedy Loud delivery catalog (store id KLC).
 * A same-store payload with at least one priced product is the menu.
 * The old 50-product floor rejected the live 49-product catalog and left the shipped snapshot on screen.
 * If a later read fails or cannot be used, serve the last good menu in this process, then that snapshot.
 */

export const DELIVERY_STORE_ID = "KLC";
const DELIVERY_CATALOG_URL = "https://milestone-1-demo.vercel.app/api/catalog?store=KLC";

export type DeliveryPriceOption = { key: string; label: string; price: number };

export type DeliveryProduct = {
  publicProductId: string;
  name: string;
  tier: string;
  category: string;
  strain: string;
  thc: string;
  effects: string[];
  description: string | null;
  images: string[];
  priceOptions: DeliveryPriceOption[];
  offers?: unknown[];
};

export type DeliveryMenu = {
  products: DeliveryProduct[];
  importedAt: string;
};

type CatalogCache = { current: DeliveryMenu | null };

const memory = globalThis as typeof globalThis & { __klcDeliveryLastGood?: DeliveryMenu | null };
const processCache: CatalogCache = {
  get current() {
    return memory.__klcDeliveryLastGood ?? null;
  },
  set current(value: DeliveryMenu | null) {
    memory.__klcDeliveryLastGood = value;
  },
};

export function resetDeliveryCatalogCache(): void {
  memory.__klcDeliveryLastGood = null;
}

function pricedOption(option: unknown): option is DeliveryPriceOption {
  if (!option || typeof option !== "object") return false;
  const row = option as DeliveryPriceOption;
  return typeof row.key === "string" && typeof row.label === "string" && typeof row.price === "number" && Number.isFinite(row.price);
}

/** Priced rows the delivery page can render. Unpriced or incomplete rows are dropped. */
export function validDeliveryProducts(raw: unknown): DeliveryProduct[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((entry): entry is DeliveryProduct => {
    if (!entry || typeof entry !== "object") return false;
    const product = entry as DeliveryProduct;
    return typeof product.publicProductId === "string"
      && product.publicProductId.length > 0
      && typeof product.name === "string"
      && product.name.trim().length > 0
      && typeof product.tier === "string"
      && product.tier.length > 0
      && Array.isArray(product.images)
      && Array.isArray(product.effects)
      && Array.isArray(product.priceOptions)
      && product.priceOptions.some(pricedOption);
  });
}

function menuFrom(products: DeliveryProduct[], importedAt: unknown): DeliveryMenu {
  return { products, importedAt: typeof importedAt === "string" ? importedAt : "" };
}

export function shippedDeliveryMenu(snapshot: { products?: unknown; importedAt?: unknown } | null | undefined): DeliveryMenu {
  return menuFrom(validDeliveryProducts(snapshot?.products), snapshot?.importedAt);
}

/**
 * One catalog response decides the menu.
 * Version ids and import times are not store signals.
 * Any non-empty priced list for this store is the menu, including 49 products.
 * A bad response keeps the previous menu, then the shipped snapshot.
 */
export function resolveDeliveryCatalog(input: {
  status: number;
  data: Record<string, unknown> | null;
  storeId: string;
  saved: DeliveryMenu | null;
  snapshot: DeliveryMenu;
}): { menu: DeliveryMenu; saved: DeliveryMenu | null } {
  const { status, data, storeId, saved, snapshot } = input;
  const fallback = saved && saved.products.length > 0 ? saved : snapshot;
  if (!data || data.code === "STORE_NOT_FOUND" || status < 200 || status >= 300 || data.ok === false || data.storeId !== storeId) {
    return { menu: fallback, saved };
  }
  const products = validDeliveryProducts(data.products);
  if (products.length === 0) return { menu: fallback, saved };
  const menu = menuFrom(products, data.importedAt);
  return { menu, saved: menu };
}

export async function getDeliveryCatalog(
  snapshotInput: { products?: unknown; importedAt?: unknown } | null | undefined,
  fetchImpl: typeof fetch = fetch,
  cache: CatalogCache = processCache,
): Promise<DeliveryMenu> {
  const snapshot = shippedDeliveryMenu(snapshotInput);
  const saved = cache.current && cache.current.products.length > 0 ? cache.current : null;
  try {
    const response = await fetchImpl(DELIVERY_CATALOG_URL, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(15000),
    } as RequestInit);
    const text = await response.text();
    let data: Record<string, unknown> | null = null;
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = null;
    }
    const decided = resolveDeliveryCatalog({ status: response.status, data, storeId: DELIVERY_STORE_ID, saved, snapshot });
    if (decided.saved && decided.saved.products.length > 0 && decided.menu === decided.saved) cache.current = decided.saved;
    return decided.menu;
  } catch {
    if (saved) return saved;
    return snapshot;
  }
}
