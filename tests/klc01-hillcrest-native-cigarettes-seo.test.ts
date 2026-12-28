import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { NAP } from "../app/lib/gbp-location.ts";

const cigPage = await readFile(
  new URL("../app/native-cigarettes-hillcrest-brampton/page.tsx", import.meta.url),
  "utf8",
);
const cigLib = await readFile(new URL("../app/lib/hillcrestNativeCigarettes.ts", import.meta.url), "utf8");
const sitemap = await readFile(new URL("../app/sitemap.ts", import.meta.url), "utf8");
const homeClient = await readFile(new URL("../app/HomePageClient.tsx", import.meta.url), "utf8");
const footer = await readFile(new URL("../app/components/Footer.tsx", import.meta.url), "utf8");

test("Hillcrest native cigarettes page keeps locked URL, title, H1, and canonical", () => {
  assert.match(cigLib, /path: "\/native-cigarettes-hillcrest-brampton"/);
  assert.match(cigLib, /title: "Hillcrest Native Cigarettes \| Kennedy Loud"/);
  assert.match(cigLib, /h1: "Hillcrest \/ Kennedy Native Cigarettes in Central Brampton"/);
  assert.match(cigLib, /canonical: `\$\{NAP\.website\.replace\(\/\\\/\$\/, ""\)\}\/native-cigarettes-hillcrest-brampton`/);
  assert.match(cigPage, /absolute: HILLCREST_NATIVE_CIGARETTES\.title/);
  assert.match(cigPage, /canonical: HILLCREST_NATIVE_CIGARETTES\.canonical/);
  assert.match(cigPage, /<h1 className=\{styles\.h1\}>\{HILLCREST_NATIVE_CIGARETTES\.h1\}<\/h1>/);
});

test("Hillcrest native cigarettes page loads live cigarette cards from getLiveMenu", () => {
  assert.match(cigPage, /getLiveMenu/);
  assert.match(cigPage, /isHillcrestCigaretteCategory/);
  assert.match(cigPage, /\/item\/\$\{item\.slug\}/);
  assert.match(cigPage, /href=\{HILLCREST_NATIVE_CIGARETTES\.menuHref\}/);
  assert.match(cigLib, /key === "CIGARETTE" \|\| key === "CIGARETTES"/);
});

test("Hillcrest native cigarettes copy stays packs and cartons, NAP, and 19+", () => {
  const publicCopy = `${cigPage}\n${cigLib}`;
  assert.match(publicCopy, /packs and cartons only/i);
  assert.match(publicCopy, /NAP\.address/);
  assert.match(cigLib, /49 Hillcrest Ave Unit 104/);
  assert.match(cigPage, /tel:\$\{NAP\.phoneIntl\}/);
  assert.match(publicCopy, /Adults 19\+/);
  assert.doesNotMatch(publicCopy, /loose cigarette|single cigarette|singles/i);
  assert.doesNotMatch(publicCopy, /Falby|Torbram|Springdale/i);
  assert.equal(NAP.hours, "Open 24 Hours");
  assert.equal(NAP.phoneIntl, "+12892061181");
  assert.equal(NAP.address, "49 Hillcrest Ave Unit 104, Brampton, ON L6W 1Y7");
});

test("Hillcrest native cigarettes FAQs cover five local topics in details markup", () => {
  const questions = [...cigLib.matchAll(/q: "([^"]+)"/g)].map((match) => match[1]);
  assert.ok(questions.length >= 5);
  assert.match(cigLib, /packs and cartons only/i);
  assert.match(cigLib, /Open 24 Hours|NAP\.hours/);
  assert.match(cigLib, /49 Hillcrest Ave Unit 104|NAP\.address/);
  assert.match(cigLib, /live menu/i);
  assert.match(cigLib, /photo ID/);
  assert.match(cigLib, /Walk-in is the default/);
  assert.match(cigPage, /<details /);
  assert.match(cigPage, /"@type": "FAQPage"/);
  assert.match(cigPage, /"@type": "BreadcrumbList"/);
  assert.equal((cigPage.match(/"@type": "FAQPage"/g) || []).length, 1);
  assert.equal((cigPage.match(/"@type": "BreadcrumbList"/g) || []).length, 1);
});

test("Hillcrest native cigarettes URL stays in sitemap, homepage, and footer", () => {
  assert.match(sitemap, /\$\{BASE\}\/native-cigarettes-hillcrest-brampton/);
  assert.match(
    sitemap,
    /url: `\$\{BASE\}\/native-cigarettes-hillcrest-brampton`, lastModified: now, changeFrequency: "weekly" as const, priority: 0\.9/,
  );
  assert.match(homeClient, /\/native-cigarettes-hillcrest-brampton/);
  assert.match(footer, /\/native-cigarettes-hillcrest-brampton/);
});
