import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact — Commander des épices à Ouagadougou",
  description:
    "Contactez NURIBA Épices par WhatsApp ou téléphone pour commander vos épices naturelles avec livraison à Ouagadougou.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Commander des épices à Ouagadougou | NURIBA Épices",
    description: "Commandez vos épices NURIBA sur WhatsApp, livraison à Ouagadougou.",
    url: "/contact",
    images: [OG_IMAGE],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
