"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Category, Coupon, Order, OrderStatus, SiteConfig, Tone } from "@/lib/schemas";
import { formatMoney, safeImageSrc, slugify, toneBgClass } from "@/lib/utils";
import { ImageUploadInput } from "./ImageUploadInput";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

export function OrdersTab({
  site,
  orders,
  onStatusChange,
  onDelete,
  notify,
}: {
  site: SiteConfig;
  orders: Order[];
  onStatusChange: (id: string, status: OrderStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  notify: (msg: string, tone?: "ok" | "err") => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
          Orders
        </h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Track demo orders placed from checkout and update fulfilment statuses.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-10 text-center text-sm text-[var(--color-text-muted)]">
          No orders yet. Place a demo order on /checkout to see it appear here.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                      {order.id}
                    </h3>
                    <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase">
                      {order.paymentMethod}
                    </span>
                    {order.couponCode && (
                      <span className="px-2 py-0.5 rounded-full bg-[var(--color-butter)] text-[10px] font-bold">
                        {order.couponCode}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    {order.customer.name} · {order.customer.phone} · {order.customer.city}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {order.customer.address} ({order.customer.pincode})
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <select
                    aria-label={`Status for ${order.id}`}
                    value={order.status}
                    onChange={async (e) => {
                      await onStatusChange(order.id, e.target.value as OrderStatus);
                      notify(`${order.id} marked ${e.target.value}.`);
                    }}
                    className="input-editorial !py-1.5 !px-3 !text-xs font-bold capitalize w-auto"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <span className="font-bold text-base tabular-nums text-[var(--color-primary)]">
                    {formatMoney(order.total, site.brand.currency)}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm(`Delete ${order.id}?`)) return;
                      await onDelete(order.id);
                      notify(`Deleted ${order.id}.`);
                    }}
                    className="p-2 text-[var(--color-danger)] hover:bg-[var(--color-blush)] rounded-full cursor-pointer"
                    aria-label={`Delete ${order.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--color-border)] flex flex-wrap gap-2">
                {order.items.map((item, idx) => (
                  <span
                    key={`${order.id}-${idx}`}
                    className="px-3 py-1 rounded-full bg-[var(--color-background)] border border-[var(--color-border)] text-xs font-medium"
                  >
                    {item.quantity}× {item.name} ({item.variantLabel})
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function CategoriesTab({
  categories,
  onSave,
  onDelete,
  notify,
}: {
  categories: Category[];
  onSave: (cat: Category) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  notify: (msg: string, tone?: "ok" | "err") => void;
}) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("/images/motichoor-ladoo.jpg");
  const [tone, setTone] = useState<Tone>("peach");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onSave({
      id: `cat-${Date.now()}`,
      slug: slugify(name),
      name: name.trim(),
      description: "",
      image,
      tone,
      showInShopTabs: true,
      order: categories.length + 1,
    });
    setName("");
    notify("Category added.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
          Categories
        </h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Organise storefront collections and their pastel card tones.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 space-y-4"
      >
        <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
          Add category
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Festive Boxes"
              className="input-editorial"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Card pastel tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as Tone)}
              className="input-editorial capitalize"
            >
              <option value="peach">Peach</option>
              <option value="blush">Blush</option>
              <option value="sage">Sage</option>
              <option value="butter">Butter</option>
            </select>
          </div>
        </div>
        <ImageUploadInput label="Category image" value={image} onChange={setImage} />
        <button type="submit" className="btn-primary">
          <Plus className="w-4 h-4" />
          Add category
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className={`rounded-[var(--radius-card)] p-4 flex items-center justify-between gap-3 ${toneBgClass(cat.tone)}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={safeImageSrc(cat.image)}
                alt={cat.name}
                className="w-12 h-12 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="font-bold text-[var(--color-primary)] truncate">{cat.name}</p>
                <p className="text-xs text-[var(--color-primary)]/70">/{cat.slug}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!confirm(`Delete category "${cat.name}"?`)) return;
                await onDelete(cat.id);
                notify(`Deleted "${cat.name}".`);
              }}
              aria-label={`Delete ${cat.name}`}
              className="p-2 rounded-full bg-white/70 text-[var(--color-danger)] hover:bg-white cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CouponsTab({
  coupons,
  onSave,
  onDelete,
  notify,
}: {
  coupons: Coupon[];
  onSave: (c: Coupon) => Promise<void>;
  onDelete: (code: string) => Promise<void>;
  notify: (msg: string, tone?: "ok" | "err") => void;
}) {
  const [code, setCode] = useState("");
  const [type, setType] = useState<"fixed" | "percent">("fixed");
  const [value, setValue] = useState(50);
  const [minSubtotal, setMinSubtotal] = useState(199);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    await onSave({
      code: code.trim().toUpperCase(),
      type,
      value: Number(value),
      minSubtotal: Number(minSubtotal),
      description: type === "percent" ? `${value}% off` : `₹${value} off`,
      active: true,
    });
    setCode("");
    notify("Coupon saved.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-primary)]">
          Coupons
        </h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Create promo codes validated live at the shopping bag and checkout.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 grid grid-cols-2 sm:grid-cols-5 gap-3 items-end"
      >
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-bold mb-1">Code</label>
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="DIWALI15"
            className="input-editorial uppercase"
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "fixed" | "percent")}
            className="input-editorial"
          >
            <option value="fixed">Flat ₹</option>
            <option value="percent">Percent %</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Value</label>
          <input
            type="number"
            min={1}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="input-editorial"
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Min subtotal</label>
          <input
            type="number"
            min={0}
            value={minSubtotal}
            onChange={(e) => setMinSubtotal(Number(e.target.value))}
            className="input-editorial"
          />
        </div>
        <button type="submit" className="btn-primary col-span-2 sm:col-span-1">
          Save code
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div
            key={c.code}
            className="rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 flex items-center justify-between gap-3"
          >
            <div>
              <p className="font-display text-xl font-bold text-[var(--color-primary)]">
                {c.code}
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {c.type === "percent" ? `${c.value}% off` : `₹${c.value} off`} · min ₹{c.minSubtotal}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await onDelete(c.code);
                notify(`Deleted ${c.code}.`);
              }}
              aria-label={`Delete ${c.code}`}
              className="p-2 rounded-full text-[var(--color-danger)] hover:bg-[var(--color-blush)] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
