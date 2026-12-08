"use client";

import { startTransition, useActionState, useState } from "react";
import { setOrderStatus, type OrderStatusState } from "@/actions/admin-orders";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, type OrderStatusValue } from "@/lib/order-status";

export default function OrderStatusForm({ orderId, status }: { orderId: string; status: OrderStatusValue }) {
  const [state, formAction, pending] = useActionState<OrderStatusState, FormData>(setOrderStatus, {});
  const [choice, setChoice] = useState(status);

  return (
    <form
      // Submitted by hand so React doesn't reset the dropdown after saving.
      onSubmit={(e) => {
        e.preventDefault();
        if (choice === "CANCELLED" && !window.confirm("Cancel this order? Its items go back into stock and the customer will see it as cancelled.")) return;
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="flex flex-wrap items-center gap-3 border-t border-line pt-4 mt-4"
    >
      <input type="hidden" name="orderId" value={orderId} />
      <label className="flex items-center gap-2 text-[0.85rem] text-muted">
        Status
        <select
          name="status"
          value={choice}
          onChange={(e) => setChoice(e.target.value as OrderStatusValue)}
          className="bg-bg-2 text-text border border-line-strong rounded-[10px] px-3 py-2"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={pending || choice === status}
        className="px-5 py-2 rounded-full font-semibold text-[0.85rem] bg-gradient-to-br from-accent to-accent-2 text-accent-ink disabled:opacity-50"
      >
        {pending ? "Saving…" : "Update"}
      </button>
      {state.error && <p role="alert" className="text-danger text-[0.85rem]">{state.error}</p>}
      {state.saved && choice === status && <p role="status" className="text-accent text-[0.85rem]">Saved</p>}
      {state.warning && <p role="status" className="text-danger text-[0.85rem] w-full">{state.warning}</p>}
    </form>
  );
}
