import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Recettes en vidéo avec nos épices",
  description:
    "Regardez les recettes en vidéo de NURIBA Épices et cuisinez avec nos épices de Turquie, livrées à Ouagadougou.",
  alternates: { canonical: "/recettes" },
  openGraph: {
    title: "Recettes en vidéo | NURIBA Épices",
    description: "Nos recettes en vidéo, à refaire à la maison avec les épices NURIBA.",
    url: "/recettes",
    images: [OG_IMAGE],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
