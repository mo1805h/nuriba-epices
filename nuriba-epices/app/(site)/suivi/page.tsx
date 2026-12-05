"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { supabase } from "@/lib/supabase";
import { formatFCFA } from "@/lib/utils";
import { useSettings } from "@/context/settings-context";

type Status = "en_attente_confirmation" | "nouvelle" | "preparation" | "expediee" | "livree" | "annulee";

interface Tracked {
  order_number: string;
  status: Status;
  first_name: string;
  created_at: string;
  updated_at: string;
  total: number;
  items: { name: string; quantity: number }[];
  history: { status: Status; at: string }[];
}

const STEPS: { key: Status; label: string; icon: string; hint: string }[] = [
  { key: "en_attente_confirmation", label: "Commande reçue", icon: "📝", hint: "Nous avons bien reçu votre commande." },
  { key: "nouvelle", label: "Confirmée", icon: "✅", hint: "Votre commande est confirmée." },
  { key: "preparation", label: "En préparation", icon: "👩🏾‍🍳", hint: "Nous préparons vos épices." },
  { key: "expediee", label: "En route", icon: "🛵", hint: "Votre commande est en chemin." },
  { key: "livree", label: "Livrée", icon: "🎉", hint: "Bonne cuisine avec NURIBA !" },
];

const REFRESH_MS = 30_000;

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SuiviPage() {
  const { settings } = useSettings();
  const [num, setNum] = useState("");
  const [last4, setLast4] = useState("");
  const [order, setOrder] = useState<Tracked | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);

  const lookup = useCallback(async (n: string, l: string, silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    const { data, error: err } = await supabase.rpc("track_order", {
      p_order_number: n,
      p_phone_last4: l,
    });
    if (!silent) setLoading(false);
    if (err) {
      if (!silent)
        setError(
          err.message?.includes("Trop de tentatives")
            ? "Trop de tentatives. Réessayez dans une heure ou écrivez-nous sur WhatsApp."
            : "Une erreur est survenue. Réessayez dans un instant."
        );
      return;
    }
    if (!data) {
      if (!silent) {
        setOrder(null);
        setError("Aucune commande trouvée. Vérifiez le numéro de commande et les 4 derniers chiffres de votre téléphone.");
      }
      return;
    }
    setOrder(data as Tracked);
    setCheckedAt(new Date());
  }, []);

  // Pre-fill from the link (?n=CMD-2026-0040&t=1234)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const n = p.get("n") ?? "";
    const t = p.get("t") ?? "";
    if (n) setNum(n);
    if (t) setLast4(t);
    if (n && t.length === 4) lookup(n, t);
  }, [lookup]);

  // Live refresh while the page is open
  useEffect(() => {
    if (!order || order.status === "livree" || order.status === "annulee") return;
    const id = setInterval(() => lookup(order.order_number, last4, true), REFRESH_MS);
    return () => clearInterval(id);
  }, [order, last4, lookup]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const l = last4.replace(/[^\d]/g, "");
    if (!num.trim()) return setError("Entrez votre numéro de commande.");
    if (l.length !== 4) return setError("Entrez les 4 derniers chiffres de votre téléphone.");
    const url = new URL(window.location.href);
    url.searchParams.set("n", num.trim());
    url.searchParams.set("t", l);
    window.history.replaceState(null, "", url.toString());
    lookup(num.trim(), l);
  }

  const cancelled = order?.status === "annulee";
  const currentIdx = order ? STEPS.findIndex((s) => s.key === order.status) : -1;
  const reachedAt = (key: Status) =>
    order?.history.filter((h) => h.status === key).at(-1)?.at ?? null;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-5 py-12 md:px-8">
        <div className="text-center">
          <p className="text-4xl">📦</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-deep-green">Suivre ma commande</h1>
          <p className="mt-2 text-sm text-muted">
            Entrez votre numéro de commande et les 4 derniers chiffres du téléphone utilisé pour commander.
          </p>
        </div>

        <form onSubmit={submit} className="mt-8 rounded-2xl border border-border-soft bg-white p-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
            <div>
              <label htmlFor="tr-num" className="mb-1 block text-xs font-semibold text-deep-green">
                Numéro de commande
              </label>
              <input
                id="tr-num"
                value={num}
                onChange={(e) => setNum(e.target.value)}
                placeholder="CMD-2026-0040"
                autoCapitalize="characters"
                className="w-full rounded-xl border border-border-soft px-4 py-3 text-sm outline-none focus:border-deep-green"
              />
            </div>
            <div>
              <label htmlFor="tr-phone" className="mb-1 block text-xs font-semibold text-deep-green">
                4 derniers chiffres du tél.
              </label>
              <input
                id="tr-phone"
                value={last4}
                onChange={(e) => setLast4(e.target.value.replace(/[^\d]/g, "").slice(0, 4))}
                placeholder="1234"
                inputMode="numeric"
                maxLength={4}
                className="w-full rounded-xl border border-border-soft px-4 py-3 text-sm tracking-widest outline-none focus:border-deep-green"
              />
            </div>
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-xl bg-deep-green py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {loading ? "Recherche…" : "Voir l'état de ma commande"}
          </button>
        </form>

        {order && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-deep-green p-6 text-white">
              <p className="text-sm text-white/75">Bonjour {order.first_name} 👋</p>
              <p className="mt-1 text-sm">
                Commande <b className="text-gold">{order.order_number}</b> · passée le {fmtDate(order.created_at)}
              </p>
              <p className="mt-3 font-display text-2xl font-bold">
                {cancelled ? "❌ Commande annulée" : `${STEPS[currentIdx]?.icon} ${STEPS[currentIdx]?.label}`}
              </p>
              <p className="mt-1 text-sm text-white/80">
                {cancelled
                  ? "Cette commande a été annulée. Contactez-nous sur WhatsApp pour toute question."
                  : STEPS[currentIdx]?.hint}
              </p>
            </div>

            {!cancelled && (
              <div className="rounded-2xl border border-border-soft bg-white p-5">
                <ol className="relative">
                  {STEPS.map((s, i) => {
                    const done = i <= currentIdx;
                    const current = i === currentIdx;
                    const at = done ? reachedAt(s.key) : null;
                    return (
                      <li key={s.key} className="relative flex gap-4 pb-6 last:pb-0">
                        {i < STEPS.length - 1 && (
                          <span
                            className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${
                              i < currentIdx ? "bg-deep-green" : "bg-border-soft"
                            }`}
                          />
                        )}
                        <span
                          className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
                            done ? "bg-deep-green text-white" : "bg-[#f1efe9] text-muted"
                          } ${current ? "ring-4 ring-gold/40" : ""}`}
                        >
                          {done ? (current ? s.icon : "✓") : i + 1}
                        </span>
                        <div className="pt-1">
                          <p className={`text-sm font-bold ${done ? "text-deep-green" : "text-muted"}`}>{s.label}</p>
                          {at && <p className="text-xs text-muted">{fmtDate(at)}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            <div className="rounded-2xl border border-border-soft bg-white p-5">
              <h2 className="font-display text-lg font-bold text-deep-green">Contenu</h2>
              <ul className="mt-3 divide-y divide-border-soft text-sm">
                {order.items.map((it, i) => (
                  <li key={i} className="flex justify-between py-2">
                    <span>{it.name}</span>
                    <span className="font-semibold">× {it.quantity}</span>
                  </li>
                ))}
              </ul>
              {order.total > 0 && (
                <div className="mt-2 flex justify-between border-t border-border-soft pt-3">
                  <span className="font-semibold text-deep-green">Total</span>
                  <span className="font-display text-xl font-bold text-spice">{formatFCFA(order.total)}</span>
                </div>
              )}
            </div>

            {checkedAt && !cancelled && order.status !== "livree" && (
              <p className="text-center text-xs text-muted">
                Mise à jour automatique · dernière vérification à{" "}
                {checkedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
              </p>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/produits"
                className="flex-1 rounded-xl border-2 border-deep-green py-3 text-center text-sm font-bold text-deep-green"
              >
                Voir nos épices
              </Link>
              <a
                href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                  "Bonjour NURIBA, j'ai une question sur ma commande " + order.order_number + "."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-xl bg-[#25D366] py-3 text-center text-sm font-bold text-white"
              >
                💬 Une question ? WhatsApp
              </a>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
