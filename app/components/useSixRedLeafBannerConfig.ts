"use client";

import { useEffect, useState } from "react";

const CONFIG_URL =
  "https://xiunwctdcneminuiylip.supabase.co/rest/v1/fleet_banner_config?id=eq.srl_top_banner&select=enabled,disabled_stores,href,desktop_image,mobile_image";
const CONFIG_KEY = "sb_publishable_0tzH7Rydb7yTIwRD286v1A_ouLWvOve";

export const SRL_STORE_IDS: string[] = ["KLC", "KLC01", "kennedylouds"];

const DEFAULT_HREF = "https://sixredleaf.com/delivery";

export type SixRedLeafBannerConfig = {
  visible: boolean;
  href: string;
  desktopImage: string | null;
  mobileImage: string | null;
};

export const HIDDEN_SRL_BANNER_CONFIG: SixRedLeafBannerConfig = {
  visible: false,
  href: DEFAULT_HREF,
  desktopImage: null,
  mobileImage: null,
};

function nonEmpty(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

export function resolveSixRedLeafBannerConfig(
  rows: unknown,
  storeIds: string[] = SRL_STORE_IDS,
): SixRedLeafBannerConfig {
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row || typeof row !== "object") return HIDDEN_SRL_BANNER_CONFIG;

  const record = row as Record<string, unknown>;
  const mine = new Set(storeIds.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const disabled = Array.isArray(record.disabled_stores)
    ? record.disabled_stores.map((s: unknown) => String(s).trim().toLowerCase())
    : [];
  const offForThisStore = disabled.some((s: string) => mine.has(s));

  return {
    visible: record.enabled === true && !offForThisStore,
    href: nonEmpty(record.href) ?? DEFAULT_HREF,
    desktopImage: nonEmpty(record.desktop_image),
    mobileImage: nonEmpty(record.mobile_image),
  };
}

export function useSixRedLeafBannerConfig(storeIds: string[] = SRL_STORE_IDS): SixRedLeafBannerConfig {
  const [config, setConfig] = useState<SixRedLeafBannerConfig>(HIDDEN_SRL_BANNER_CONFIG);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    let cancelled = false;

    fetch(CONFIG_URL, {
      cache: "no-store",
      headers: { apikey: CONFIG_KEY },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        if (!cancelled) setConfig(resolveSixRedLeafBannerConfig(rows, storeIds));
      })
      .catch(() => {
        if (!cancelled) setConfig(HIDDEN_SRL_BANNER_CONFIG);
      })
      .finally(() => clearTimeout(timer));

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [storeIds]);

  return config;
}
