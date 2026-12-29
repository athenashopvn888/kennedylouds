import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  HIDDEN_SRL_BANNER_CONFIG,
  SRL_STORE_IDS,
  resolveSixRedLeafBannerConfig,
} from "../app/components/useSixRedLeafBannerConfig.ts";

const hook = fs.readFileSync("app/components/useSixRedLeafBannerConfig.ts", "utf8");
const banner = fs.readFileSync("app/components/SixRedLeafTopBanner.tsx", "utf8");
const navbar = fs.readFileSync("app/components/Navbar.tsx", "utf8");

test("SRL banner starts hidden so the server HTML cannot flash it", () => {
  assert.equal(HIDDEN_SRL_BANNER_CONFIG.visible, false);
  assert.match(hook, /useState<SixRedLeafBannerConfig>\(HIDDEN_SRL_BANNER_CONFIG\)/);
  assert.match(banner, /if \(isTvBoardPath\(pathname\) \|\| !srl\.visible\) return null;/);
  assert.match(navbar, /<SixRedLeafTopBanner \/>/);
  assert.deepEqual(SRL_STORE_IDS, ["KLC", "KLC01", "kennedylouds"]);
});

test("SRL banner stays hidden unless the config explicitly enables this store", () => {
  assert.equal(resolveSixRedLeafBannerConfig(null).visible, false);
  assert.equal(resolveSixRedLeafBannerConfig([]).visible, false);
  assert.equal(resolveSixRedLeafBannerConfig({ enabled: true }).visible, false);
  assert.equal(resolveSixRedLeafBannerConfig([{ enabled: false }]).visible, false);
  assert.equal(resolveSixRedLeafBannerConfig([{ enabled: "true" }]).visible, false);
  assert.equal(resolveSixRedLeafBannerConfig([{}]).visible, false);
  assert.equal(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["KLC01"] }]).visible,
    false,
  );
  assert.equal(
    resolveSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["kennedylouds"] }]).visible,
    false,
  );
});

test("SRL banner shows with href and image overrides when enabled for this store", () => {
  const shown = resolveSixRedLeafBannerConfig([
    {
      enabled: true,
      disabled_stores: ["OTHER"],
      href: " https://sixredleaf.com/custom ",
      desktop_image: " https://cdn.example/desktop.webp ",
      mobile_image: "https://cdn.example/mobile.webp",
    },
  ]);
  assert.deepEqual(shown, {
    visible: true,
    href: "https://sixredleaf.com/custom",
    desktopImage: "https://cdn.example/desktop.webp",
    mobileImage: "https://cdn.example/mobile.webp",
  });

  const defaults = resolveSixRedLeafBannerConfig([{ enabled: true, href: "  ", desktop_image: "" }]);
  assert.equal(defaults.visible, true);
  assert.equal(defaults.href, "https://sixredleaf.com/delivery");
  assert.equal(defaults.desktopImage, null);
  assert.equal(defaults.mobileImage, null);
});
