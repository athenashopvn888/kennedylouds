"use client";
import CohortDeliveryActions from "./CohortDeliveryActions";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import styles from "./Navbar.module.css";
import GoogleReviewButton from "./GoogleReviewButton";
import FlowerBogoStrip from "./FlowerBogoStrip";
import SixRedLeafTopBanner from "./SixRedLeafTopBanner";
import { SHOW_CIGARETTES } from "../lib/siteConfig";

const ALL_LINKS: { href: string; label: string; featured?: boolean }[] = [
  { href: "/exotic-weed", label: "Exotic Weed" },
  { href: "/premium-weed", label: "Premium Weed" },
  { href: "/aaa-weed", label: "AAA+ Weed" },
  { href: "/aa-weed", label: "AA Weed" },
  { href: "/budget-weed", label: "Budget Weed" },
  { href: "/items/edibles", label: "Edibles" },
  { href: "/items/prerolls", label: "Pre-Rolls" },
  { href: "/items/vapes", label: "Nic Vape" },
  { href: "/items/vape-disposables", label: "THC Vape" },
  { href: "/items/concentrates", label: "Concentrates" },
  { href: "/items/magic", label: "Magic Stuff" },
  { href: "/items/cigarettes", label: "Cigarettes" },
  { href: "/items/add-ons", label: "Accessories" },
  { href: "/delivery", label: "DELIVERY MENU" },
  { href: "/cannabis-delivery-hillcrest-brampton", label: "Hillcrest Delivery" },
  { href: "/careers/budtender", label: "Join Team", featured: true },
  { href: "/resources", label: "Resources" },
  { href: "/guides", label: "Guides" },
  { href: "/visit", label: "Find Unit 104" },
  { href: "/24-hour-dispensary-brampton", label: "Open Now FAQ" },
  { href: "/cannabis-store-brampton", label: "Cannabis Store Brampton" },
  { href: "/weed-dispensary-brampton", label: "Hillcrest / Kennedy" },
  { href: "/faq", label: "FAQ" },
];

const NAV_LINKS = SHOW_CIGARETTES ? ALL_LINKS : ALL_LINKS.filter((link) => link.href !== "/items/cigarettes");

export default function Navbar() {
  const pathname = usePathname();
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const [canAdvance, setCanAdvance] = useState(false);
  const updateScrollState = useCallback(() => { const scrollBar = scrollBarRef.current; if (!scrollBar) return; setCanAdvance(scrollBar.scrollWidth - scrollBar.clientWidth - scrollBar.scrollLeft > 2); }, []);
  useEffect(() => { const scrollBar = scrollBarRef.current; if (!scrollBar) return; updateScrollState(); scrollBar.addEventListener("scroll", updateScrollState, { passive: true }); window.addEventListener("resize", updateScrollState); const resizeObserver = new ResizeObserver(updateScrollState); resizeObserver.observe(scrollBar); if (scrollBar.firstElementChild) resizeObserver.observe(scrollBar.firstElementChild); return () => { scrollBar.removeEventListener("scroll", updateScrollState); window.removeEventListener("resize", updateScrollState); resizeObserver.disconnect(); }; }, [pathname, updateScrollState]);
  const advanceScrollBar = () => { const scrollBar = scrollBarRef.current; if (!scrollBar) return; const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; scrollBar.scrollBy({ left: Math.max(180, scrollBar.clientWidth * 0.75), behavior: reduceMotion ? "auto" : "smooth" }); };

  return (
    <>
    <nav className={styles.navbar} id="main-nav">
      <div className={styles.topBar}>
        <Link
          href="/"
          className={styles.logo}
          aria-label="Kennedy Loud Cannabis"
          style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}
        >
          <span style={{ fontSize: "14px", fontWeight: 900, color: "#42f28f" }}>KLC</span>
          <span
            className={styles.brand}
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "18px",
              letterSpacing: "0.04em",
              color: "white",
              textShadow: "0 0 12px rgba(255,255,255,0.2)",
            }}
          >
            KENNEDY LOUD CANNABIS
          </span>
        </Link>
        <div className={styles.topBarRight}>
          <GoogleReviewButton />
          <Link href="/delivery" className={styles.gamesBtn}>
            DELIVERY MENU
          </Link>
          <span className={styles.open}>
            <span className={styles.dot}></span>
            Open 24 Hours
          </span>
        </div>
      </div>

      <div className={styles.scrollShell}>
        <div ref={scrollBarRef} id="store-menu-scrollbar" className={styles.scrollBar}>
          <div className={styles.scrollInner}>
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.pill} ${link.featured ? styles.pillHiring : ""} ${isActive ? styles.pillActive : ""}`}
              >
                {link.label}
              </Link>
            );
          })}
          </div>
        </div>
        {canAdvance && <button type="button" className={styles.scrollAdvance} aria-label="Show more navigation links" aria-controls="store-menu-scrollbar" onClick={advanceScrollBar}><span aria-hidden="true">›</span></button>}
      </div>
      <CohortDeliveryActions />
      {pathname !== "/" ? <FlowerBogoStrip /> : null}
    </nav>
    <SixRedLeafTopBanner />
    </>
  );
}
