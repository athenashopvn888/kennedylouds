import RefreshStoreMenu from "./components/RefreshStoreMenu";
import CigaretteStateProvider from "./components/CigaretteStateProvider";
import FleetContentProvider from "./components/FleetContentProvider";
import FullNameNap from "./components/FullNameNap";
import MobileBottomBar from "./components/MobileBottomBar";
import PinnedNavClearance from "./components/PinnedNavClearance";
import { getCigaretteSnapshot, toPublicCigaretteState } from "./lib/cigaretteFeed";
import { publicWebsiteCigaretteFlag } from "./lib/cigDecision";
import { getFleetContent } from "./lib/fleetContent";
import { SHOW_CIGARETTES } from "./lib/siteConfig";
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const revalidate = 60;

const ROOT_METADATA: Metadata = {
  metadataBase: new URL("https://kennedyloudcannabis.com"),
  title: {
    default: "Kennedy Loud Cannabis | 24 Hour Weed Dispensary Brampton",
    template: "%s | Kennedy Loud Cannabis",
  },
  description:
    "Kennedy Loud Cannabis is a 24-hour weed dispensary at 49 Hillcrest Ave Unit 104, Brampton, near Kennedy Rd. Flower, vapes, edibles. Call +1 (289) 206-1181. Adults 19+.",
  keywords: [
    "weed dispensary Brampton",
    "cannabis dispensary Brampton",
    "weed store Brampton",
    "24 hour dispensary Brampton",
    "Hillcrest Ave dispensary",
    "Kennedy Road Brampton weed",
    "Kennedy Loud Cannabis",
    "cheap weed Brampton",
    "dispensary near me",
    "edibles Brampton",
    "vapes",
    "pre-rolls",
    ...(process.env.NEXT_PUBLIC_SHOW_CIGARETTES === "true" ? ["native cigarettes Brampton"] : []),
  ],
  openGraph: {
    type: "website",
    locale: "en_CA",
    url: "https://kennedyloudcannabis.com",
    siteName: "Kennedy Loud Cannabis",
    title: "Kennedy Loud Cannabis | 24 Hour Weed Dispensary Brampton",
    description:
      "Kennedy Loud Cannabis is a 24-hour weed dispensary at 49 Hillcrest Ave Unit 104, Brampton, near Kennedy Rd. Flower, vapes, edibles. Call +1 (289) 206-1181. Adults 19+.",
    images: [
      {
        url: "https://kennedyloudcannabis.com/wp-content/uploads/2026/04/46Oi5.jpg",
        width: 1200,
        height: 630,
        alt: "Kennedy Loud Cannabis — 24 Hour Weed Dispensary in Brampton",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kennedy Loud Cannabis | 24 Hour Weed Dispensary Brampton",
    description: "24-hour weed dispensary at 49 Hillcrest Ave Unit 104, Brampton, near Kennedy Rd. Call +1 (289) 206-1181. Adults 19+.",
    images: ["https://kennedyloudcannabis.com/wp-content/uploads/2026/04/46Oi5.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "https://kennedyloudcannabis.com",
  },
  verification: {
    // google: "your-google-verification-code",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const fleet = await getFleetContent();
  if (!fleet.active) return ROOT_METADATA;
  const description = fleet.pages.Home?.metaDescription || "";
  if (!description || description === ROOT_METADATA.description) return ROOT_METADATA;
  return {
    ...ROOT_METADATA,
    description,
    openGraph: { ...ROOT_METADATA.openGraph, description },
    twitter: { ...ROOT_METADATA.twitter, description },
  };
}

/* ── JSON-LD Structured Data ── */
const storeJsonLd = {
  "@context": "https://schema.org",
  "@type": "CannabisStore",
  "@id": "https://kennedyloudcannabis.com/#store",
  name: "Kennedy Loud Cannabis Dispensary Weed Delivery",
  alternateName: "Kennedy Loud Cannabis",
  hasMap: "https://www.google.com/maps/place/?q=place_id:ChIJk4EH_lwVK4gR-Ag6p82yvFQ",
  sameAs: ["https://www.google.com/maps/place/?q=place_id:ChIJk4EH_lwVK4gR-Ag6p82yvFQ"],
  description: "Cannabis dispensary at 49 Hillcrest Ave Unit 104 in Brampton, ON. Shop exotic, premium, AAA+, AA, and budget flower tiers plus edibles, prerolls, and vapes. Open 24 Hours.",
  url: "https://kennedyloudcannabis.com/",
  telephone: "+12892061181",
  image: "https://kennedyloudcannabis.com/wp-content/uploads/2026/04/7Clmh.jpg",
  priceRange: "$3 - $12/g",
  address: {
    "@type": "PostalAddress",
    streetAddress: "49 Hillcrest Ave Unit 104",
    addressLocality: "Brampton",
    addressRegion: "ON",
    postalCode: "L6W 1Y7",
    addressCountry: "CA",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 43.6940006,
    longitude: -79.7477885,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "00:00",
      closes: "23:59",
    },
  ],
  areaServed: ["Brampton", "Hillcrest Ave", "Kennedy Road", "Downtown Brampton", "Queen Street"],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://kennedyloudcannabis.com/#website",
  name: "Kennedy Loud Cannabis",
  url: "https://kennedyloudcannabis.com",
  publisher: { "@id": "https://kennedyloudcannabis.com/#store" },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [fleet, cigaretteSnapshot] = await Promise.all([getFleetContent(), getCigaretteSnapshot()]);
  const cigarettes = toPublicCigaretteState(cigaretteSnapshot);
  const websiteCigarettes = publicWebsiteCigaretteFlag(cigaretteSnapshot.web, SHOW_CIGARETTES);
  const storeJson = fleet.active
    ? {
        ...storeJsonLd,
        name: fleet.nap.schemaName,
        alternateName: fleet.nap.name,
        telephone: fleet.nap.phoneTel,
        url: fleet.nap.website.endsWith("/") ? fleet.nap.website : `${fleet.nap.website}/`,
        hasMap: fleet.nap.mapsSearchUrl,
        sameAs: [fleet.nap.mapsSearchUrl],
        address: {
          ...storeJsonLd.address,
          streetAddress: fleet.nap.street,
          addressLocality: fleet.nap.city,
          addressRegion: fleet.nap.province,
          postalCode: fleet.nap.postalCode,
        },
        geo: {
          ...storeJsonLd.geo,
          latitude: Number(fleet.nap.lat),
          longitude: Number(fleet.nap.lng),
        },
      }
    : storeJsonLd;
  return (
    <html lang="en">
      <head>
        <meta name="fleet-content-version" content={fleet.version} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([storeJson, websiteJsonLd]) }}
        />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-0JBPDPJ0VX"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-0JBPDPJ0VX');
            `
          }}
        />
      </head>
      <body>
        <RefreshStoreMenu />
        <Link className="deliveryAnnouncement" href="/delivery">
          NEW DELIVERY MENU IS HERE — CLICK TO EXPLORE
        </Link>
        <FleetContentProvider value={{ active: fleet.active, version: fleet.version, nap: fleet.nap }}>
          <CigaretteStateProvider value={{ ...cigarettes, web: websiteCigarettes }}>
            {children}
            <FullNameNap />
            <PinnedNavClearance />
            <MobileBottomBar />
          </CigaretteStateProvider>
        </FleetContentProvider>
      </body>
    </html>
  );
}
