import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { RESOURCE_PAGES, RESOURCE_PATHS, RESOURCE_SITE, getResourceBySegments } from "../app/resources/resourceData.ts";

const routeSource = await readFile(new URL("../app/resources/[...slug]/page.tsx", import.meta.url), "utf8");
const sitemapSource = await readFile(new URL("../app/sitemap.ts", import.meta.url), "utf8");
const nextConfig = await readFile(new URL("../next.config.ts", import.meta.url), "utf8");

const PATH = "/resources/autoflower-vs-photoperiod-cannabis";
const TITLE = "Autoflower vs Photoperiod: The Clock vs the Calendar, Explained Plain";
const CANONICAL = "https://kennedyloudcannabis.com/resources/autoflower-vs-photoperiod-cannabis";

test("autoflower vs photoperiod article is a self-canonical resource with Article dates", () => {
  const page = getResourceBySegments(["autoflower-vs-photoperiod-cannabis"]);
  assert.ok(page);
  assert.equal(page.path, PATH);
  assert.equal(page.title, TITLE);
  assert.equal(page.seoTitle, undefined);
  assert.equal(page.lastChecked, "November 17, 2026");
  assert.equal(page.datePublished, "2026-12-25");
  assert.equal(page.dateModified, "2026-12-25");
  assert.equal(page.omitBreadcrumbSchema, true);
  assert.equal(page.faqs, undefined);
  assert.equal(page.metaDescription.length <= 155, true);
  assert.equal(page.metaDescription.endsWith("."), true);
  assert.equal((page.metaDescription.match(/[.!?]/g) || []).length, 1);
  assert.equal(RESOURCE_SITE, "https://kennedyloudcannabis.com");
  assert.equal(`${RESOURCE_SITE}${page.path}`, CANONICAL);
  assert.equal(RESOURCE_PATHS.includes(PATH), true);
  assert.equal(RESOURCE_PAGES.filter((entry) => entry.path === PATH).length, 1);
  assert.match(sitemapSource, /RESOURCE_PATHS/);
  assert.match(routeSource, /datePublished: page\.datePublished/);
  assert.match(routeSource, /mainEntityOfPage: canonical/);
  assert.match(routeSource, /omitBreadcrumbSchema/);
  assert.match(routeSource, /index: true/);
  assert.match(routeSource, /follow: true/);
  assert.match(routeSource, /title: \{ absolute: title \}/);
  assert.match(routeSource, /name: "Kennedy Loud Cannabis"/);
  assert.doesNotMatch(nextConfig, /autoflower-vs-photoperiod-cannabis/);
  assert.doesNotMatch(routeSource, /"@type": "Review"|"@type": "AggregateRating"|"@type": "Product"|"@type": "Offer"/);
});

test("autoflower vs photoperiod body stays verbatim and free of prices, phones, and 3.5", () => {
  const page = RESOURCE_PAGES.find((entry) => entry.path === PATH);
  assert.ok(page);
  const copy = [
    page.title,
    page.summary,
    page.metaDescription,
    page.lastChecked,
    ...(page.blocks ?? []).flatMap((block) => {
      if (block.type === "table") return [...block.headers, ...block.rows.flat()];
      if ("items" in block) return block.items;
      return [block.text];
    }),
    ...(page.quickLinks ?? []).map((link) => link.href),
  ].join("\n");
  assert.match(copy, /November 17, 2026/);
  assert.match(copy, /Two cannabis plants\. One waits for the nights to get long before it flowers\./);
  assert.match(copy, /The University of Saskatchewan's gardening program puts it this way/);
  assert.match(copy, /need 12 hours of uninterrupted darkness to flower/);
  assert.match(copy, /\*ruderalis\*/);
  assert.match(copy, /\*\*The cannabis label\.\*\*/);
  assert.match(copy, /\*\*auto flower vs photoperiod\*\*/);
  assert.match(copy, /\[shatter vs wax\]\(\/resources\/what-is-shatter-vs-wax\)/);
  assert.match(copy, /\[hash oil vs cannabis oil labels\]\(\/resources\/hash-oil-vs-cannabis-oil-labels\)/);
  assert.match(copy, /Questions\? Bring them to Hillcrest Ave/);
  assert.match(copy, /Bring government-issued photo ID\./);
  assert.equal(copy.match(/\]\((?!\/(?:resources\/what-is-shatter-vs-wax|resources\/hash-oil-vs-cannabis-oil-labels)\))/g), null);
  const quickHrefs = (page.quickLinks ?? []).map((link) => link.href);
  assert.deepEqual(quickHrefs, ["/resources/what-is-shatter-vs-wax", "/resources/hash-oil-vs-cannabis-oil-labels"]);
  assert.doesNotMatch(copy, /\/flower\/|\/items\//);
  assert.doesNotMatch(copy, /we carry/i);
  assert.doesNotMatch(copy, /https?:\/\//);
  assert.doesNotMatch(copy, /3\.5/);
  assert.doesNotMatch(copy, /(?:\+1|\(\d{3}\)|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b|289|206-1181|tel:|Farmers Link)/);
  assert.doesNotMatch(copy, /\$|\b(?:price|prices|deal|deals|coupon|discount|promo|delivery window)\b/i);
});
