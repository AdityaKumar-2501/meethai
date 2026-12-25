"use client";

import React, { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { Category, Product, ProductVariant, SiteConfig } from "@/lib/schemas";
import { formatMoney, safeImageSrc, slugify } from "@/lib/utils";
import { ImageUploadInput } from "./ImageUploadInput";

function blankProduct(defaultCategory: string): Product {
  const id = `prod-${Date.now()}`;
  return {
    id,
    slug: `new-item-${Date.now().toString().slice(-4)}`,
    name: "",
    shortDescription: "",
    description: "",
    category: defaultCategory,
    tags: [defaultCategory],
    badge: "",
    eyebrow: "THE COLLECTION",
    rating: 4.8,
    reviewLabel: "Customer favourite",
    images: ["/images/kaju-katli.jpg"],
    variants: [{ id: `v-${Date.now()}`, label: "250 g", price: 299, stock: 25 }],
    ingredients: "",
    shippingNote: "Packed fresh · Ships in 1–2 business days",
    bestseller: false,
    active: true,
  };
}

export function ProductsTab({
  site,
  products,
  categories,
  onSave,
  onDelete,
  notify,
}: {
  site: SiteConfig;
  products: Product[];
  categories: Category[];
  onSave: (p: Product) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  notify: (msg: string, tone?: "ok" | "err") => void;
}) {
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const normalized: Product = {
        ...editing,
        slug: slugify(editing.slug || editing.name),
        tags: Array.from(new Set([editing.category, ...editing.tags])),
      };
      await onSave(normalized);
      setEditing(null);
      notify(`Saved "${normalized.name}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save product.", "err");
    } finally {
      setSaving(false);
    }
  };

  const updateVariant = (idx: number, patch: Partial<ProductVariant>) => {
    if (!editing) return;
    const next = [...editing.variants];
    next[idx] = { ...next[idx], ...patch };
    setEditing({ ...editing, variants: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
            Products
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Update prices, weights, stock, images, or publish new items straight to the storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(blankProduct(categories[0]?.slug ?? "mithai"))}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add product
        </button>
      </div>

      {/* Mobile Product Cards (< md) */}
      <div className="md:hidden space-y-3">
        {products.map((p) => {
          const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
          return (
            <div
              key={`mob-${p.id}`}
              className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-4 flex flex-col gap-3"
            >
              <div className="flex items-start gap-3">
                <img
                  src={safeImageSrc(p.images[0])}
                  alt={p.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[var(--color-border)]"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[var(--color-primary)] truncate">{p.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)] capitalize">
                    {p.category.replace(/-/g, " ")} ·{" "}
                    <span className="font-bold text-[var(--color-primary)]">
                      {formatMoney(p.variants[0]?.price ?? 0, site.brand.currency)}
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        totalStock < 15
                          ? "bg-[var(--color-blush)] text-[var(--color-danger)]"
                          : "bg-[var(--color-sage)] text-[var(--color-primary)]"
                      }`}
                    >
                      {totalStock} units
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        p.active
                          ? "bg-[var(--color-sage)] text-[var(--color-primary)]"
                          : "bg-[var(--color-border)] text-[var(--color-text-muted)]"
                      }`}
                    >
                      {p.active ? "Live" : "Hidden"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setEditing(structuredClone(p))}
                  className="btn-outline flex-1 !py-2 !text-xs min-h-[40px]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm(`Delete "${p.name}"?`)) return;
                    await onDelete(p.id);
                    notify(`Deleted "${p.name}".`);
                  }}
                  aria-label={`Delete ${p.name}`}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[40px] rounded-full border border-[var(--color-border)] text-[var(--color-danger)] hover:bg-[var(--color-blush)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Product Table (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)]">
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]/60 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
            <tr>
              <th className="py-3.5 px-4 font-bold">Item</th>
              <th className="py-3.5 px-4 font-bold">Category</th>
              <th className="py-3.5 px-4 font-bold">Starting price</th>
              <th className="py-3.5 px-4 font-bold">Stock</th>
              <th className="py-3.5 px-4 font-bold">Status</th>
              <th className="py-3.5 px-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {products.map((p) => {
              const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
              return (
                <tr key={p.id} className="hover:bg-[var(--color-background)]/60 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={safeImageSrc(p.images[0])}
                        alt={p.name}
                        className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[var(--color-border)]"
                      />
                      <div>
                        <p className="font-bold text-[var(--color-primary)]">{p.name}</p>
                        <p className="text-xs text-[var(--color-text-muted)] line-clamp-1">
                          {p.shortDescription}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 capitalize text-[var(--color-text-muted)]">
                    {p.category.replace(/-/g, " ")}
                  </td>
                  <td className="py-3 px-4 font-bold tabular-nums">
                    {formatMoney(p.variants[0]?.price ?? 0, site.brand.currency)}
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        totalStock < 15
                          ? "bg-[var(--color-blush)] text-[var(--color-danger)]"
                          : "bg-[var(--color-sage)] text-[var(--color-primary)]"
                      }`}
                    >
                      {totalStock} units
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          p.active
                            ? "bg-[var(--color-sage)] text-[var(--color-primary)]"
                            : "bg-[var(--color-border)] text-[var(--color-text-muted)]"
                        }`}
                      >
                        {p.active ? "Live" : "Hidden"}
                      </span>
                      {p.bestseller && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--color-butter)] text-[var(--color-primary)]">
                          Bestseller
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(structuredClone(p))}
                        aria-label={`Edit ${p.name}`}
                        className="p-2 rounded-full hover:bg-[var(--color-surface-muted)] text-[var(--color-primary)] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Delete "${p.name}"?`)) return;
                          await onDelete(p.id);
                          notify(`Deleted "${p.name}".`);
                        }}
                        aria-label={`Delete ${p.name}`}
                        className="p-2 rounded-full hover:bg-[var(--color-blush)] text-[var(--color-danger)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Editor Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#2e0c18]/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[var(--radius-banner)] bg-[var(--color-background)] border border-[var(--color-border)] p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                {products.some((p) => p.id === editing.id) ? `Edit ${editing.name}` : "New product"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-9 h-9 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Product name</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      name: e.target.value,
                      slug: slugify(e.target.value),
                    })
                  }
                  className="input-editorial"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">URL slug</label>
                <input
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  className="input-editorial"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="input-editorial"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Badge (optional)</label>
                <input
                  value={editing.badge}
                  placeholder="BESTSELLER"
                  onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                  className="input-editorial"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Short tagline</label>
                <input
                  value={editing.shortDescription}
                  onChange={(e) =>
                    setEditing({ ...editing, shortDescription: e.target.value })
                  }
                  className="input-editorial"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Full description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="input-editorial"
                />
              </div>
            </div>

            <ImageUploadInput
              label="Primary product image"
              value={editing.images[0] ?? ""}
              onChange={(url) =>
                setEditing({
                  ...editing,
                  images: [url, ...editing.images.slice(1)],
                })
              }
            />

            {/* Variants */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--color-border)]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Variants &amp; pricing
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      variants: [
                        ...editing.variants,
                        { id: `v-${Date.now()}`, label: "500 g", price: 499, stock: 20 },
                      ],
                    })
                  }
                  className="text-xs font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  + Add variant
                </button>
              </div>
              {editing.variants.map((v, idx) => (
                <div key={v.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    className="input-editorial col-span-5 !py-2 !text-sm"
                    placeholder="Label (e.g. 250 g)"
                    value={v.label}
                    onChange={(e) => updateVariant(idx, { label: e.target.value })}
                  />
                  <input
                    type="number"
                    min={0}
                    className="input-editorial col-span-3 !py-2 !text-sm"
                    placeholder="Price"
                    value={v.price}
                    onChange={(e) => updateVariant(idx, { price: Number(e.target.value) })}
                  />
                  <input
                    type="number"
                    min={0}
                    className="input-editorial col-span-3 !py-2 !text-sm"
                    placeholder="Stock"
                    value={v.stock}
                    onChange={(e) => updateVariant(idx, { stock: Number(e.target.value) })}
                  />
                  <button
                    type="button"
                    disabled={editing.variants.length <= 1}
                    onClick={() =>
                      setEditing({
                        ...editing,
                        variants: editing.variants.filter((_, i) => i !== idx),
                      })
                    }
                    className="col-span-1 p-2 text-[var(--color-danger)] disabled:opacity-30 cursor-pointer"
                    aria-label="Remove variant"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  className="accent-[var(--color-primary)] w-4 h-4"
                />
                Visible on storefront
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.bestseller}
                  onChange={(e) =>
                    setEditing({ ...editing, bestseller: e.target.checked })
                  }
                  className="accent-[var(--color-primary)] w-4 h-4"
                />
                Feature in Bestsellers
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? "Saving..." : "Save product"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
