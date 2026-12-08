import { requireAdmin } from "@/lib/admin";
import { createItem } from "@/actions/items";
import ItemForm from "@/components/admin/ItemForm";

export default async function NewItemPage() {
  await requireAdmin();

  return (
    <div>
      <h1 className="text-[1.6rem] mb-6">Add item</h1>
      <ItemForm action={createItem} submitLabel="Create item" />
    </div>
  );
}
