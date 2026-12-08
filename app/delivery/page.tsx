import type { Metadata } from "next";
import DeliveryContent, { type Product } from "./DeliveryContent";
import { getDeliveryCatalog } from "../lib/deliveryCatalog";
import menu from "./delivery-menu.json";

export const metadata: Metadata = {
  title: "Delivery Menu | Kennedy Loud Cannabis",
  description: "Browse the Kennedy Loud Cannabis delivery product catalog and compare flower tiers and prices.",
  alternates: { canonical: "https://kennedyloudcannabis.com/delivery" },
};

export default async function DeliveryPage() {
  const catalog = await getDeliveryCatalog(menu);
  const structuredData = { "@context": "https://schema.org", "@type": "CollectionPage", name: "Kennedy Loud Cannabis Delivery Menu", url: "https://kennedyloudcannabis.com/delivery", mainEntity: { "@type": "ItemList", numberOfItems: menu.products.length, itemListElement: menu.products.map((product, index) => ({ "@type": "ListItem", position: index + 1, name: product.name })) } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} /><DeliveryContent products={catalog.products as Product[]} /></>;
}
