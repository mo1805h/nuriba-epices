import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Suivre ma commande",
  description: "Suivez l'état de votre commande NURIBA Épices avec votre numéro de commande.",
  alternates: { canonical: "/suivi" },
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
