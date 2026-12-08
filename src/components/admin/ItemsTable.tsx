"use client";

import { useMemo, useState } from "react";
import { isSoldOut } from "@/lib/inventory";
import Link from "next/link";
import { formatCents } from "@/lib/money";
import ItemRowActions from "@/components/admin/ItemRowActions";

export type AdminItemRow = {
  id: string;
  name: string;
  slug: string;
  priceCents: number;
  active: boolean;
  outOfStock: boolean;
  stock: number | null;
  strengths: unknown;
  imageUrl: string | null;
  updatedAt: string | Date;
};

export default function ItemsTable({ items }: { items: AdminItemRow[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) => item.name.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <div>
      <div className="mb-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search items by name or slug…"
          className="w-full max-w-sm bg-bg-2 border border-line-strong rounded-[10px] px-4 py-2.5 text-[0.88rem]"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-muted">No items match “{query}”.</p>
      ) : (
        <>
        {/* Phones: one card per item so Edit / Hide / Delete are always on screen */}
        <ul className="md:hidden flex flex-col gap-3">
          {filtered.map((item) => (
            <li key={item.id} className="border border-line rounded-2xl p-4 bg-panel">
              <div className="flex items-center gap-3 mb-3">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt="" className="w-12 h-12 rounded-lg object-contain bg-[#07101e] border border-line shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-lg border border-line bg-gradient-to-br from-[#0f1c33] to-[#07101e] shrink-0" />
                )}
                <div className="min-w-0">
                  <Link href={`/admin/items/${item.id}/edit`} className="font-medium break-words hover:text-accent">
                    {item.name}
                  </Link>
                  <div className="text-muted text-[0.78rem]">
                    {formatCents(item.priceCents)} · {item.active ? "Visible" : "Hidden"}
                    {(item.outOfStock || isSoldOut(item)) && <span className="text-danger"> · Out of stock</span>}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <Link
                  href={`/admin/items/${item.id}/edit`}
                  className="min-h-[40px] inline-flex items-center px-3 rounded-lg border border-line-strong text-accent text-[0.85rem]"
                >
                  Edit
                </Link>
                <ItemRowActions id={item.id} active={item.active} />
              </div>
            </li>
          ))}
        </ul>

        <div className="hidden md:block overflow-x-auto border border-line rounded-2xl">
          <table className="w-full text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-line text-muted text-[0.78rem] uppercase tracking-[0.08em]">
                <th className="px-4 py-3 font-semibold">Item</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Updated</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt=""
                          className="w-10 h-10 rounded-lg object-contain bg-[#07101e] border border-line shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg border border-line bg-gradient-to-br from-[#0f1c33] to-[#07101e] shrink-0" />
                      )}
                      <div>
                        <Link
                          href={`/admin/items/${item.id}/edit`}
                          className="font-medium hover:text-accent transition-colors"
                        >
                          {item.name}
                        </Link>
                        <div className="text-muted text-[0.78rem] font-mono">{item.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{formatCents(item.priceCents)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        item.active
                          ? "text-[0.76rem] font-semibold text-success border border-success/30 bg-success/10 rounded-full px-2.5 py-0.5"
                          : "text-[0.76rem] font-semibold text-muted border border-line-strong bg-white/[0.02] rounded-full px-2.5 py-0.5"
                      }
                    >
                      {item.active ? "Visible" : "Hidden"}
                    </span>
                    {(item.outOfStock || isSoldOut(item)) && <span className="block text-danger text-xs mt-2">Out of stock</span>}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(item.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-4">
                      <Link
                        href={`/admin/items/${item.id}/edit`}
                        className="text-accent hover:underline text-[0.82rem]"
                      >
                        Edit
                      </Link>
                      <ItemRowActions id={item.id} active={item.active} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}
