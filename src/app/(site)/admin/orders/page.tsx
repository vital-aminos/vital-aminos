import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { formatCents } from "@/lib/money";
import { ORDER_STATUS_LABEL } from "@/lib/order-status";
import OrderStatusForm from "@/components/admin/OrderStatusForm";

const PAGE_LIMIT = 100;


export default async function AdminOrdersPage() {
  await requireAdmin();

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: PAGE_LIMIT,
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { item: { select: { name: true } } } },
      },
    }),
    prisma.order.count(),
  ]);

  return (
    <div>
      <h1 className="text-[1.6rem] mb-1">Orders</h1>
      <p className="text-muted text-[0.9rem] mb-8">
        {total > orders.length ? `Showing the newest ${orders.length} of ${total} orders.` : `${total} order${total === 1 ? "" : "s"}, newest first.`}
      </p>

      {orders.length === 0 ? (
        <p className="text-muted">No orders yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <article key={order.id} className="bg-panel border border-line rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                <div className="min-w-0 break-words">
                  <h2 className="text-[1rem] font-semibold">Order #{order.id.slice(-8)}</h2>
                  <p className="text-[0.9rem]">{order.user.name ?? "No name"}</p>
                  {order.user.email && (
                    <a href={`mailto:${order.user.email}`} className="text-accent text-[0.85rem] break-all">
                      {order.user.email}
                    </a>
                  )}
                  <p className="text-muted text-[0.78rem]">
                    {order.createdAt.toLocaleString("en-US", {
                      timeZone: "America/New_York",
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}{" "}
                    ET
                  </p>
                </div>
                <span className="text-[0.78rem] font-semibold text-accent border border-line-strong bg-accent-soft rounded-full px-3 py-1">
                  {ORDER_STATUS_LABEL[order.status]}
                </span>
              </div>
              <ul className="text-[0.9rem] text-muted border-t border-line pt-3 mb-3">
                {order.items.map((line) => (
                  <li key={line.id} className="flex justify-between gap-4 py-1">
                    <span>
                      {line.quantity}× {line.item.name}
                      {line.strength ? ` (${line.strength})` : ""}
                      <span className="opacity-70"> at {formatCents(line.priceCents)}</span>
                    </span>
                    <span>{formatCents(line.priceCents * line.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="text-right font-semibold text-accent">Total {formatCents(order.totalCents)}</div>
              <OrderStatusForm orderId={order.id} status={order.status} />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
