import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "À propos — Épices de Turquie vendues au Burkina Faso",
  description:
    "Découvrez NURIBA Épices, marque d'épices importées de Turquie et vendues à Ouagadougou, Burkina Faso. De nos racines à votre table.",
  alternates: { canonical: "/a-propos" },
  openGraph: {
    title: "À propos | NURIBA Épices",
    description: "Épices importées de Turquie et vendues à Ouagadougou. De nos racines à votre table.",
    url: "/a-propos",
    images: [OG_IMAGE],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
