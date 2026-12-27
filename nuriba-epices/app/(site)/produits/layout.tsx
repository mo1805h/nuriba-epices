import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Nos épices de Turquie — Frites, poulet, viande, 6 épices",
  description:
    "Toutes les épices NURIBA à Ouagadougou : épices pour frites, poulet, viande, mélange 6 épices, poivre noir, curry, curcuma, paprika, bouillon. 1 000 F CFA le sachet de 50 g, commande WhatsApp.",
  alternates: { canonical: "/produits" },
  openGraph: {
    title: "Nos épices de Turquie | NURIBA Épices",
    description: "Épices pour frites, poulet, viande et mélange 6 épices. 1 000 F CFA le sachet, livraison à Ouagadougou.",
    url: "/produits",
    images: [OG_IMAGE],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
