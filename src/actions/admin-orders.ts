"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { ORDER_STATUSES } from "@/lib/order-status";
import { changeOrderStatus, StockError } from "@/lib/order-stock";

const schema = z.object({ orderId: z.string().min(1).max(120), status: z.enum(ORDER_STATUSES) });

export type OrderStatusState = { error?: string; saved?: boolean; warning?: string };

export async function setOrderStatus(_prev: OrderStatusState, formData: FormData): Promise<OrderStatusState> {
  await requireAdmin();
  const parsed = schema.safeParse({ orderId: formData.get("orderId"), status: formData.get("status") });
  if (!parsed.success) return { error: "Choose a valid status." };
  let notRestocked: string[] = [];
  try {
    ({ notRestocked } = await changeOrderStatus(prisma, parsed.data.orderId, parsed.data.status));
  } catch (error) {
    if (error instanceof StockError) return { error: error.message };
    return { error: "Couldn't update this order. Refresh and try again." };
  }
  revalidatePath("/", "layout");
  return {
    saved: true,
    warning: notRestocked.length
      ? `Not restocked (stock no longer tracked for it): ${notRestocked.join(", ")}`
      : undefined,
  };
}
