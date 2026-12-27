"use client";

import { usePathname } from "next/navigation";
import styles from "./SixRedLeafTopBanner.module.css";
import { useSixRedLeafBannerConfig } from "./useSixRedLeafBannerConfig";

const DESKTOP_SRC = "/images/sixredleaf-delivery-desktop.webp";
const MOBILE_SRC = "/images/sixredleaf-delivery-mobile.webp";
const IMAGE_ALT = "Native cigarette carton delivery Toronto - Six Red Leaf (Sponsored)";
const LINK_LABEL = "SixRedLeaf Smoke Shop - Native Smoke Delivery (Sponsored)";

function isTvBoardPath(pathname: string | null) {
  if (!pathname) return false;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return path === "/tv" || path === "/tv2" || path.startsWith("/tv/") || path.startsWith("/tv2/");
}

export default function SixRedLeafTopBanner() {
  const pathname = usePathname();
  const srl = useSixRedLeafBannerConfig();
  if (isTvBoardPath(pathname) || !srl.visible) return null;

  return (
    <aside className={styles.wrap} data-sixredleaf-top-banner="" aria-label="Sponsored delivery">
      <a
        className={styles.link}
        href={srl.href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        aria-label={LINK_LABEL}
      >
        <img
          className={styles.desktop}
          src={srl.desktopImage ?? DESKTOP_SRC}
          alt={IMAGE_ALT}
          width={1440}
          height={480}
        />
        <img
          className={styles.mobile}
          src={srl.mobileImage ?? MOBILE_SRC}
          alt={IMAGE_ALT}
          width={800}
          height={800}
        />
      </a>
    </aside>
  );
}
