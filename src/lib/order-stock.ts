// Database work that must keep orders and stock counts in step.
import type { Prisma, PrismaClient } from "@prisma/client";
import { adjustStock } from "./inventory";
import type { OrderStatusValue } from "./order-status";

const TX_OPTIONS = { maxWait: 10000, timeout: 20000 };

/** A problem worth showing to the person; throwing it rolls the transaction back. */
export class StockError extends Error {}

/** Locks the product row so two orders can't both take the last unit. */
export async function lockItem(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT "id" FROM "Item" WHERE "id" = ${id} FOR UPDATE`;
  return tx.item.findUnique({ where: { id } });
}

// Always lock products in the same order, so concurrent orders can't deadlock.
const byItem = <T extends { itemId: string }>(lines: T[]) =>
  [...lines].sort((a, b) => a.itemId.localeCompare(b.itemId));

export type NewLine = { itemId: string; strength: string | null; quantity: number; priceCents: number };

export function createOrderTakingStock(db: PrismaClient, userId: string, totalCents: number, lines: NewLine[]) {
  return db.$transaction(async (tx) => {
    const items: (NewLine & { stockTaken: number })[] = [];
    for (const line of byItem(lines)) {
      const item = await lockItem(tx, line.itemId);
      const label = line.strength ? ` (${line.strength})` : "";
      if (!item || !item.active || item.outOfStock) {
        throw new StockError(`${item?.name ?? "A product"}${label} is no longer available. Please review your cart.`);
      }
      const change = adjustStock(item, line.strength, -line.quantity);
      if (change.result === "missing") {
        throw new StockError(`${item.name}${label} is no longer available. Please review your cart.`);
      }
      if (change.result === "insufficient") {
        throw new StockError(
          change.left === 0
            ? `${item.name}${label} just sold out.`
            : `Only ${change.left} of ${item.name}${label} left. Please lower the quantity.`,
        );
      }
      if (change.result === "ok") await tx.item.update({ where: { id: item.id }, data: change.data });
      items.push({ ...line, stockTaken: change.result === "ok" ? line.quantity : 0 });
    }
    return tx.order.create({ data: { userId, totalCents, items: { create: items } } });
  }, TX_OPTIONS);
}

/**
 * Changes an order's status. Cancelling returns its units to stock (once);
 * reopening a cancelled order takes them out again. Returns any lines that
 * could not be restocked.
 */
export function changeOrderStatus(db: PrismaClient, orderId: string, status: OrderStatusValue) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "Order" WHERE "id" = ${orderId} FOR UPDATE`;
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
    const cancelling = status === "CANCELLED" && order.status !== "CANCELLED";
    const reopening = status !== "CANCELLED" && order.status === "CANCELLED";
    const notRestocked: string[] = [];

    if (cancelling || reopening) {
      for (const line of byItem(order.items)) {
        if (cancelling && line.stockTaken === 0) continue;
        const item = await lockItem(tx, line.itemId);
        if (!item) continue;
        const name = line.strength ? `${item.name} (${line.strength})` : item.name;
        const change = adjustStock(item, line.strength, cancelling ? line.stockTaken : -line.quantity);
        if (reopening && change.result === "insufficient") {
          throw new StockError(`Can't reopen: only ${change.left} of ${name} left.`);
        }
        if (reopening && change.result === "missing") {
          throw new StockError(`Can't reopen: ${name} is no longer offered.`);
        }
        if (change.result === "ok") await tx.item.update({ where: { id: item.id }, data: change.data });
        else if (cancelling) notRestocked.push(name);
        await tx.orderItem.update({
          where: { id: line.id },
          data: { stockTaken: reopening && change.result === "ok" ? line.quantity : 0 },
        });
      }
    }
    await tx.order.update({ where: { id: orderId }, data: { status } });
    return { notRestocked };
  }, TX_OPTIONS);
}
