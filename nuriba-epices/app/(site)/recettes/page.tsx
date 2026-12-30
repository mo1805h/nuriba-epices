"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { useSettings } from "@/context/settings-context";
import { supabase } from "@/lib/supabase";
import RecipePlayer from "@/components/recipes/recipe-player";
import type { RecipeVideo } from "@/types";

export default function RecipesPage() {
  const { settings } = useSettings();
  const [recipes, setRecipes] = useState<RecipeVideo[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [open, setOpen] = useState<RecipeVideo | null>(null);

  useEffect(() => {
    supabase
      .from("recipes")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        setRecipes((data as RecipeVideo[]) ?? []);
        setState(error ? "error" : "ready");
      });
  }, []);

  return (
    <>
      <Header />
      <main>
        <section className="bg-deep-green px-5 py-14 text-center text-white md:px-8">
          <h1 className="font-display text-3xl font-bold md:text-5xl">Nos recettes en vidéo</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/80 md:text-base">
            Regardez, puis refaites-les à la maison avec vos épices NURIBA.
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
          {state === "loading" && <p className="text-center text-sm text-muted">Chargement des recettes…</p>}

          {state === "error" && (
            <p className="text-center text-sm text-muted">
              Les recettes n&apos;ont pas pu être chargées. Vérifiez votre connexion et rechargez la page.
            </p>
          )}

          {state === "ready" && recipes.length === 0 && (
            <div className="mx-auto max-w-md text-center">
              <p className="font-display text-2xl font-bold text-deep-green">Nos premières recettes arrivent bientôt</p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/produits" className="rounded-full bg-deep-green px-6 py-3 text-sm font-bold text-white">
                  Voir nos épices
                </Link>
                {settings.tiktokUrl && (
                  <a
                    href={settings.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border-2 border-deep-green px-6 py-3 text-sm font-bold text-deep-green"
                  >
                    Nous suivre sur TikTok
                  </a>
                )}
              </div>
            </div>
          )}

          {recipes.length > 0 && (
            <>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
                {recipes.map((r) => (
                  <li key={r.id}>
                    <button onClick={() => setOpen(r)} className="group block w-full text-left" aria-label={`Regarder : ${r.title}`}>
                      <span className="relative block aspect-[3/4] overflow-hidden rounded-2xl bg-deep-green">
                        {r.poster_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={r.poster_url}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold text-deep-green">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </span>
                        </span>
                      </span>
                      <span className="font-display mt-3 block text-lg font-bold leading-snug text-deep-green">{r.title}</span>
                      {r.items?.length > 0 && (
                        <span className="mt-1 block text-xs font-semibold text-muted">Voir et commander les épices</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-12 text-center">
                <Link href="/produits" className="inline-block rounded-full bg-deep-green px-6 py-3 text-sm font-bold text-white hover:bg-mid-green">
                  Commander les épices
                </Link>
              </div>
            </>
          )}
        </section>
      </main>
      {open && <RecipePlayer recipe={open} onClose={() => setOpen(null)} />}
      <Footer />
    </>
  );
}
