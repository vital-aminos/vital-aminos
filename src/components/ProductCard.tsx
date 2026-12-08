import { readStrengths } from "@/lib/product-options";
import { isSoldOut } from "@/lib/inventory";
import Link from "next/link";
import Price from "@/components/Price";
import AddToCartButton from "@/components/AddToCartButton";

export type ProductCardItem = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  outOfStock?: boolean;
  stock?: number | null;
  category?: string | null;
  strengths?: unknown;
  note?: string | null;
  imageUrl?: string | null;
};

export default function ProductCard({
  item,
  isSignedIn,
  discountPercent = 0,
}: {
  item: ProductCardItem;
  isSignedIn: boolean;
  discountPercent?: number;
}) {
  const strengths = readStrengths(item.strengths);
  const startingPrice = strengths.length ? Math.min(...strengths.map(o => o.priceCents)) : item.priceCents;
  const initials = item.name.split(" ")[0];

  return (
    <article className="bg-gradient-to-b from-panel-2 to-panel border border-line rounded-2xl overflow-hidden flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.4)] transition-all hover:-translate-y-1.5 hover:border-accent hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6),0_0_0_1px_var(--accent-soft)]">
      <Link href={`/item/${item.slug}`} className="block">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.name}
            className="aspect-[4/3] w-full object-contain p-4 bg-gradient-to-b from-[#0f1c33] to-[#07101e] border-b border-line"
          />
        ) : (
          <div className="aspect-[4/3] grid place-items-center text-accent font-serif text-2xl border-b border-line bg-gradient-to-br from-[#0f1c33] to-[#07101e]">
            {initials}
          </div>
        )}
      </Link>
      <div className="p-5 flex flex-col gap-1.5 flex-1">
        <Link href={`/item/${item.slug}`} className="font-semibold text-[1rem] hover:text-accent transition-colors">
          {item.name}
        </Link>
        {item.category && <span className="text-muted text-xs">{item.category}</span>}
        {strengths.length > 0 && <span className="text-muted text-xs">From</span>}
        <Price cents={startingPrice} percent={discountPercent} className="text-accent text-[0.95rem] font-semibold" />
        {item.note && <span className="text-muted text-[0.8rem] mb-3.5">{item.note} • COA included</span>}
        {item.outOfStock || isSoldOut(item) ? <span className="mt-auto text-center rounded-full border border-danger/40 px-6 py-3 text-sm font-semibold text-danger">Out of stock</span> : strengths.length > 0 ? <Link href={`/item/${item.slug}`} className="mt-auto text-center rounded-full border border-line-strong px-6 py-3 text-sm font-semibold hover:text-accent hover:border-accent">Choose compound content</Link> : <AddToCartButton itemId={item.id} isSignedIn={isSignedIn} />}
      </div>
    </article>
  );
}
