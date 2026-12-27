"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import type { SiteConfig, ThemeConfig } from "@/lib/schemas";
import { ImageUploadInput } from "./ImageUploadInput";

export function ContentTab({
  site,
  onSave,
  notify,
}: {
  site: SiteConfig;
  onSave: (next: SiteConfig) => Promise<void>;
  notify: (msg: string, tone?: "ok" | "err") => void;
}) {
  const [draft, setDraft] = useState<SiteConfig>(structuredClone(site));
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(draft);
      notify("Storefront content updated! Refreshing live pages.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save content.", "err");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
            Storefront Content
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Swap brand copy, announcement bar, hero, and shipping rules — instantly rebrand the whole store.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Publish changes"}
        </button>
      </div>

      {/* Brand */}
      <section className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">Brand identity</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Brand name</label>
            <input
              value={draft.brand.name}
              onChange={(e) =>
                setDraft({ ...draft, brand: { ...draft.brand, name: e.target.value } })
              }
              className="input-editorial"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Tagline</label>
            <input
              value={draft.brand.tagline}
              onChange={(e) =>
                setDraft({ ...draft, brand: { ...draft.brand, tagline: e.target.value } })
              }
              className="input-editorial"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Support phone</label>
            <input
              value={draft.brand.phone}
              onChange={(e) =>
                setDraft({ ...draft, brand: { ...draft.brand, phone: e.target.value } })
              }
              className="input-editorial"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">
              WhatsApp Business number
            </label>
            <input
              placeholder="+91 98200 12345"
              value={draft.brand.whatsappNumber ?? ""}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  brand: { ...draft.brand, whatsappNumber: e.target.value },
                })
              }
              className="input-editorial"
            />
            <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
              Used for product queries, order help, and confirmation sharing. Include country code.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Announcement bar text</label>
            <input
              value={draft.announcement.text}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  announcement: { ...draft.announcement, text: e.target.value },
                })
              }
              className="input-editorial"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Free shipping threshold</label>
            <input
              type="number"
              min={0}
              value={draft.shipping.freeShippingThreshold}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  shipping: {
                    ...draft.shipping,
                    freeShippingThreshold: Number(e.target.value),
                  },
                })
              }
              className="input-editorial"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Flat delivery fee</label>
            <input
              type="number"
              min={0}
              value={draft.shipping.flatRate}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  shipping: { ...draft.shipping, flatRate: Number(e.target.value) },
                })
              }
              className="input-editorial"
            />
          </div>
        </div>
      </section>

      {/* Hero */}
      <section className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">Hero section</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Headline (top line)</label>
            <input
              value={draft.hero.titleLead}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, titleLead: e.target.value } })
              }
              className="input-editorial"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Headline (italic line)</label>
            <input
              value={draft.hero.titleItalic}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, titleItalic: e.target.value } })
              }
              className="input-editorial"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Hero subtitle</label>
            <textarea
              rows={2}
              value={draft.hero.subtitle}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, subtitle: e.target.value } })
              }
              className="input-editorial"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Badge pill</label>
            <input
              value={draft.hero.badge}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, badge: e.target.value } })
              }
              className="input-editorial"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Image corner tag</label>
            <input
              value={draft.hero.imageLabel}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, imageLabel: e.target.value } })
              }
              className="input-editorial"
            />
          </div>
        </div>
        <ImageUploadInput
          label="Hero photograph"
          value={draft.hero.image}
          onChange={(url) => setDraft({ ...draft, hero: { ...draft.hero, image: url } })}
        />
      </section>
    </form>
  );
}

const COLOR_FIELDS: Array<{ key: keyof ThemeConfig["colors"]; label: string }> = [
  { key: "background", label: "Canvas background" },
  { key: "primary", label: "Primary brand / headers" },
  { key: "primaryHover", label: "Primary hover" },
  { key: "blush", label: "Hero blush accent" },
  { key: "peach", label: "Shop peach accent" },
  { key: "butter", label: "Butter pill accent" },
  { key: "sage", label: "Sage mint accent" },
  { key: "border", label: "Card border" },
  { key: "textMuted", label: "Muted copy" },
];

export function ThemeTab({
  theme,
  onSave,
  notify,
}: {
  theme: ThemeConfig;
  onSave: (next: ThemeConfig) => Promise<void>;
  notify: (msg: string, tone?: "ok" | "err") => void;
}) {
  const [draft, setDraft] = useState<ThemeConfig>(structuredClone(theme));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(draft);
      notify("Theme tokens saved! Storefront palette updated.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save theme.", "err");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
            Theme Studio
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Every storefront color reads from <code className="font-semibold">content/theme.json</code>. Retint your whole brand in seconds.
          </p>
        </div>
        <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save palette"}
        </button>
      </div>

      {/* Live palette preview */}
      <div
        className="rounded-[var(--radius-banner)] p-6 border"
        style={{
          backgroundColor: draft.colors.background,
          borderColor: draft.colors.border,
        }}
      >
        <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: draft.colors.textMuted }}>
          Live preview
        </p>
        <div className="flex flex-wrap gap-3">
          {(["primary", "blush", "peach", "butter", "sage"] as const).map((k) => (
            <div
              key={k}
              className="rounded-2xl px-4 py-3 text-xs font-bold capitalize shadow-xs"
              style={{
                backgroundColor: draft.colors[k],
                color: k === "primary" ? draft.colors.primaryForeground : draft.colors.primary,
              }}
            >
              {k} · {draft.colors[k]}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {COLOR_FIELDS.map(({ key, label }) => (
          <div
            key={key}
            className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-4 flex items-center gap-3.5"
          >
            <input
              type="color"
              value={draft.colors[key]}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  colors: { ...draft.colors, [key]: e.target.value },
                })
              }
              aria-label={label}
              className="w-11 h-11 rounded-xl border border-[var(--color-border)] cursor-pointer bg-transparent shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[var(--color-primary)] truncate">{label}</p>
              <input
                value={draft.colors[key]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    colors: { ...draft.colors, [key]: e.target.value },
                  })
                }
                className="mt-1 w-full text-xs font-mono text-[var(--color-text-muted)] bg-transparent focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
