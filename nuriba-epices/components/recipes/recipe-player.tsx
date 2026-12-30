"use client";

import { useEffect, useRef } from "react";
import RecipeSpices from "@/components/recipes/recipe-spices";
import type { RecipeVideo } from "@/types";

/** Opens one recipe: the video, the spices to order, then the steps. */
export default function RecipePlayer({ recipe, onClose }: { recipe: RecipeVideo; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 sm:items-center sm:px-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={recipe.title}
        className="flex max-h-[94dvh] w-full max-w-md flex-col overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white px-5 py-3">
          <h2 className="font-display text-xl font-bold text-deep-green">{recipe.title}</h2>
          <button ref={closeRef} onClick={onClose} className="p-2 text-xl text-muted" aria-label="Fermer">✕</button>
        </div>
        <video
          src={recipe.video_url}
          poster={recipe.poster_url ?? undefined}
          controls
          autoPlay
          playsInline
          className="max-h-[55dvh] w-full shrink-0 bg-ink object-contain"
        />
        {/* Closing the video lets the cart open in front */}
        <RecipeSpices recipe={recipe} onAdded={onClose} />
        {recipe.description && (
          <p className="whitespace-pre-line p-5 text-sm leading-relaxed text-[#444]">{recipe.description}</p>
        )}
      </div>
    </div>
  );
}
