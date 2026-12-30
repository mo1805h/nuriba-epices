"use client";

import { useEffect, useRef, useState } from "react";
import { useSettings } from "@/context/settings-context";
import { supabase } from "@/lib/supabase";
import { MAX_VIDEO_MB, captureVideoPoster, deleteRecipeVideo, uploadImage, uploadRecipeVideo } from "@/lib/upload";
import type { RecipeVideo } from "@/types";
import ImageUploadField from "@/components/admin/image-upload-field";

type Draft = Omit<RecipeVideo, "id" | "sort_order"> & { id?: string };

const EMPTY: Draft = { title: "", description: "", video_url: "", poster_url: null, items: [], active: true };

export default function AdminRecipes() {
  const { products } = useSettings();
  const [rows, setRows] = useState<RecipeVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    const { data, error: err } = await supabase
      .from("recipes")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (err) setError("Impossible de charger les recettes.");
    setRows((data as RecipeVideo[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function onVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    if (!["video/mp4", "video/webm"].includes(file.type))
      return setError("Format non accepté. Utilisez une vidéo MP4 (le format des vidéos enregistrées depuis TikTok).");
    if (file.size > MAX_VIDEO_MB * 1024 * 1024)
      return setError(`Vidéo trop lourde (${Math.round(file.size / 1048576)} Mo). Maximum : ${MAX_VIDEO_MB} Mo.`);

    setUploading(true);
    try {
      const poster = await captureVideoPoster(file);
      const videoUrl = await uploadRecipeVideo(file);
      const posterUrl = poster ? await uploadImage(poster, "recipes").catch(() => null) : null;
      setDraft((d) => d && { ...d, video_url: videoUrl, poster_url: posterUrl ?? d.poster_url });
    } catch {
      setError("La vidéo n'a pas pu être envoyée. Vérifiez votre connexion et réessayez.");
    } finally {
      setUploading(false);
    }
  }

  function setSpice(productId: string, quantity: number) {
    setDraft((d) => {
      if (!d) return d;
      const items = d.items ?? [];
      if (quantity <= 0) return { ...d, items: items.filter((it) => it.product_id !== productId) };
      if (!items.some((it) => it.product_id === productId))
        return { ...d, items: [...items, { product_id: productId, quantity }] };
      return { ...d, items: items.map((it) => (it.product_id === productId ? { ...it, quantity } : it)) };
    });
  }

  async function save() {
    if (!draft) return;
    if (draft.title.trim().length < 2) return setError("Donnez un titre à la recette.");
    if (!draft.video_url) return setError("Ajoutez la vidéo de la recette.");
    setSaving(true);
    setError("");
    const row = {
      title: draft.title.trim(),
      description: draft.description?.trim() || null,
      video_url: draft.video_url,
      poster_url: draft.poster_url || null,
      items: (draft.items ?? []).filter((it) => products.some((p) => p.id === it.product_id)),
      active: draft.active,
    };
    const { error: err } = draft.id
      ? await supabase.from("recipes").update(row).eq("id", draft.id)
      : // Newest recipe goes first
        await supabase.from("recipes").insert({ ...row, sort_order: (rows[0]?.sort_order ?? 1) - 1 });
    setSaving(false);
    if (err) return setError("Enregistrement impossible. Vérifiez que vous êtes connecté avec le compte fondateur.");
    const old = rows.find((r) => r.id === draft.id);
    if (old && old.video_url !== row.video_url) deleteRecipeVideo(old.video_url);
    setDraft(null);
    load();
  }

  async function toggle(r: RecipeVideo) {
    const { error: err } = await supabase.from("recipes").update({ active: !r.active }).eq("id", r.id);
    if (err) setError("Modification impossible.");
    load();
  }

  async function remove(r: RecipeVideo) {
    if (!confirm(`Supprimer la recette « ${r.title} » et sa vidéo ?`)) return;
    const { error: err } = await supabase.from("recipes").delete().eq("id", r.id);
    if (err) return setError("Suppression impossible.");
    deleteRecipeVideo(r.video_url);
    load();
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    const renumbered = next.map((r, i) => ({ ...r, sort_order: i + 1 }));
    setRows(renumbered);
    await Promise.all(
      renumbered.map((r) => supabase.from("recipes").update({ sort_order: r.sort_order }).eq("id", r.id))
    );
  }

  return (
    <div className="max-w-3xl space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-deep-green">Recettes en vidéo</h2>
        {!draft && (
          <button
            onClick={() => {
              setError("");
              setDraft(EMPTY);
            }}
            className="rounded-full bg-deep-green px-4 py-2 text-xs font-bold text-white"
          >
            + Ajouter une recette
          </button>
        )}
      </div>
      <p className="text-sm text-muted">
        Enregistrez votre vidéo depuis TikTok sur votre téléphone, puis ajoutez-la ici. Elle apparaît tout de suite sur la page Recettes.
      </p>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-600">{error}</p>}

      {draft && (
        <div className="space-y-4 rounded-2xl border-2 border-mid-green bg-white p-5">
          <div>
            <label className="admin-label">Vidéo * (MP4, {MAX_VIDEO_MB} Mo maximum)</label>
            {draft.video_url && (
              <video
                key={draft.video_url}
                src={draft.video_url}
                poster={draft.poster_url ?? undefined}
                controls
                playsInline
                preload="metadata"
                className="mb-3 aspect-[9/16] w-40 rounded-lg bg-ink object-contain"
              />
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="block rounded-lg bg-deep-green px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {uploading ? "Envoi de la vidéo… gardez la page ouverte" : draft.video_url ? "Changer la vidéo" : "Choisir la vidéo"}
            </button>
            <input ref={fileRef} type="file" accept="video/mp4,video/webm" onChange={onVideo} className="hidden" />
          </div>
          <div>
            <label className="admin-label" htmlFor="recipe-title">Titre *</label>
            <input
              id="recipe-title"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              maxLength={100}
              placeholder="Ex : Poulet braisé aux épices NURIBA"
              className="w-full rounded-lg border border-border-soft px-3 py-2 text-sm"
            />
          </div>
          <fieldset>
            <legend className="admin-label">Épices utilisées (les clients pourront les commander en un clic)</legend>
            <ul className="divide-y divide-border-soft rounded-lg border border-border-soft">
              {products.map((p) => {
                const q = draft.items?.find((it) => it.product_id === p.id)?.quantity ?? 0;
                return (
                  <li key={p.id} className="flex min-h-12 items-center justify-between gap-3 px-3">
                    <label className="flex flex-1 items-center gap-3 py-3 text-sm font-semibold text-deep-green">
                      <input type="checkbox" checked={q > 0} onChange={(e) => setSpice(p.id, e.target.checked ? 1 : 0)} />
                      {p.name.trim()}
                    </label>
                    {q > 0 && (
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => setSpice(p.id, q - 1)} className="h-9 w-9 rounded-lg bg-border-soft font-bold" aria-label={`Moins de ${p.name.trim()}`}>−</button>
                        <span className="w-6 text-center text-sm font-bold">{q}</span>
                        <button type="button" onClick={() => setSpice(p.id, q + 1)} className="h-9 w-9 rounded-lg bg-border-soft font-bold" aria-label={`Plus de ${p.name.trim()}`}>+</button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </fieldset>
          <div>
            <label className="admin-label" htmlFor="recipe-text">Ingrédients et étapes (facultatif)</label>
            <textarea
              id="recipe-text"
              value={draft.description ?? ""}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              maxLength={3000}
              rows={5}
              className="w-full rounded-lg border border-border-soft px-3 py-2 text-sm"
            />
          </div>
          <ImageUploadField
            label="Image de couverture (prise automatiquement dans la vidéo)"
            value={draft.poster_url ?? ""}
            folder="recipes"
            onUploaded={(url) => setDraft((d) => d && { ...d, poster_url: url })}
          />
          <label className="flex items-center gap-2 text-sm font-semibold text-deep-green">
            <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
            Rendre visible sur le site
          </label>
          <div className="flex gap-2">
            <button onClick={save} disabled={saving || uploading} className="rounded-full bg-deep-green px-5 py-2 text-sm font-bold text-white disabled:opacity-60">
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
            <button onClick={() => setDraft(null)} disabled={uploading} className="rounded-full border border-border-soft px-5 py-2 text-sm font-semibold text-muted">
              Annuler
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted">Chargement…</p>
      ) : rows.length === 0 && !draft ? (
        <p className="rounded-2xl border border-dashed border-border-soft bg-white p-6 text-center text-sm text-muted">
          Aucune recette pour le moment.
        </p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r, i) => (
            <li key={r.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border-soft bg-white p-4">
              <div className="h-20 w-12 shrink-0 overflow-hidden rounded-lg bg-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.poster_url && <img src={r.poster_url} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-deep-green">{r.title}</p>
                <p className="text-xs text-muted">{r.active ? "Visible sur le site" : "Masquée"} ·{" "}
                  {r.items?.length ? `${r.items.length} épice${r.items.length > 1 ? "s" : ""}` : "aucune épice indiquée"}
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded border border-border-soft px-2 text-xs disabled:opacity-30" aria-label="Monter">↑</button>
                <button onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="rounded border border-border-soft px-2 text-xs disabled:opacity-30" aria-label="Descendre">↓</button>
                <button onClick={() => toggle(r)} className="rounded-full border border-border-soft px-3 py-1.5 text-xs font-bold text-muted">
                  {r.active ? "Masquer" : "Rendre visible"}
                </button>
                <button
                  onClick={() => {
                    setError("");
                    setDraft({ ...r });
                  }}
                  className="rounded-full border border-border-soft px-3 py-1.5 text-xs font-semibold text-deep-green"
                >
                  Modifier
                </button>
                <button onClick={() => remove(r)} className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600">Supprimer</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
