import { requireAdmin } from "@/lib/admin";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateItem } from "@/actions/items";
import { readStrengths } from "@/lib/product-options";
import ItemForm from "@/components/admin/ItemForm";

export default async function EditItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const item = await prisma.item.findUnique({ where: { id } });
  if (!item) notFound();

  const boundUpdate = updateItem.bind(null, item.id);

  return (
    <div>
      <h1 className="text-[1.6rem] mb-6">Edit item</h1>
      <ItemForm
        action={boundUpdate}
        submitLabel="Save changes"
        initial={{
          category: item.category ?? "",
          strengths: readStrengths(item.strengths),
          stock: item.stock,
          name: item.name,
          slug: item.slug,
          description: item.description,
          note: item.note ?? "",
          price: (item.priceCents / 100).toFixed(2),
          imageUrl: item.imageUrl ?? "",
          batchNumber: item.batchNumber ?? "",
          purity: item.purity ?? "",
          coaUrl: item.coaUrl ?? "",
          active: item.active,
          outOfStock: item.outOfStock,
        }}
      />
    </div>
  );
}
