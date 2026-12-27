import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/cart-context";
import { SettingsProvider } from "@/context/settings-context";
import { getTheme, themeCss } from "@/lib/themes";
import PageTracker from "@/components/analytics/page-tracker";
import { JsonLd, OG_IMAGE, SITE_URL, absoluteUrl, getInitialSiteData } from "@/lib/seo";

// NOTE: next/font/google requires network access at build time to fetch
// font files. To keep this Phase 1 build resilient in any environment
// (including offline/sandboxed CI), we use system font stacks defined in
// globals.css (--font-playfair / --font-inter fall back to Georgia/Arial).
// To re-enable Google-hosted fonts, swap this back to next/font/google
// once you have network access, or self-host the .woff2 files in /public/fonts.

export const revalidate = 300;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NURIBA Épices — Épices de Turquie à Ouagadougou, Burkina Faso",
    template: "%s | NURIBA Épices",
  },
  description:
    "Épices importées de Turquie à Ouagadougou : épices pour frites, poulet, viande, mélange 6 épices, poivre noir. Sachet de 50 g à 1 000 F CFA, commande WhatsApp et livraison.",
  keywords: [
    "épices Ouagadougou",
    "épices turques Ouagadougou",
    "épices de Turquie Burkina Faso",
    "épices pour frites Ouagadougou",
    "épices poulet Ouagadougou",
    "épices viande Ouagadougou",
    "mélange 6 épices",
    "acheter épices Ouagadougou",
    "livraison épices Ouagadougou",
    "poivre noir Ouagadougou",
    "épices Burkina Faso",
    "NURIBA",
  ],
  applicationName: "NURIBA Épices",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: {
    title: "NURIBA Épices — Épices de Turquie à Ouagadougou",
    description:
      "Épices pour frites, poulet, viande et mélange 6 épices. Sachet de 50 g à 1 000 F CFA. Commande sur WhatsApp, livraison à Ouagadougou.",
    url: "/",
    siteName: "NURIBA Épices",
    locale: "fr_BF",
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initial = await getInitialSiteData();
  const settings = initial?.settings ?? null;
  const sameAs = [settings?.instagram_url, settings?.tiktok_url, settings?.facebook_url].filter(
    (u): u is string => !!u
  );
  const storeData = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "NURIBA Épices",
    description:
      "Épices importées de Turquie et vendues à Ouagadougou, Burkina Faso : épices pour frites, poulet, viande, mélange 6 épices. Commande par WhatsApp.",
    url: SITE_URL,
    logo: absoluteUrl(settings?.logo),
    image: absoluteUrl(settings?.logo),
    telephone: settings?.whatsapp_number
      ? `+${settings.whatsapp_number.replace(/\D/g, "")}`
      : settings?.phone?.split("/")[0].trim() || undefined,
    priceRange: "1 000 F CFA",
    email: settings?.email || undefined,
    currenciesAccepted: "XOF",
    areaServed: { "@type": "City", name: "Ouagadougou" },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ouagadougou",
      addressCountry: "BF",
    },
    sameAs: sameAs.length ? sameAs : undefined,
  };
  // Tells Google the site's name, shown above the link in search results
  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "NURIBA Épices",
    alternateName: "NURIBA",
    url: SITE_URL,
    inLanguage: "fr",
  };
  return (
    <html lang="fr">
      <head>
        <style
          id="nuriba-theme"
          dangerouslySetInnerHTML={{ __html: themeCss(getTheme(settings?.theme)) }}
        />
      </head>
      <body className="font-sans antialiased bg-page text-[#1C1C1C]">
        <JsonLd data={storeData} />
        <JsonLd data={websiteData} />
        <PageTracker />
        <SettingsProvider initial={initial ?? undefined}>
          <CartProvider>{children}</CartProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
