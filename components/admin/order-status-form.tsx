"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatus } from "@/lib/actions";
import { ORDER_STATUS_EVENT } from "@/components/admin/order-status-badge";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function OrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [savedStatus, setSavedStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Keep the select in sync with the server value after a refresh.
  const [prevCurrentStatus, setPrevCurrentStatus] = useState(currentStatus);
  if (prevCurrentStatus !== currentStatus) {
    setPrevCurrentStatus(currentStatus);
    setStatus(currentStatus);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextStatus = String(formData.get("status") ?? status);
    startTransition(async () => {
      await updateOrderStatus(orderId, formData);
      // Show the new status immediately and pull fresh server data
      // (status badge on this page + the orders list) without a manual reload.
      setStatus(nextStatus);
      setSavedStatus(nextStatus);
      window.dispatchEvent(
        new CustomEvent(ORDER_STATUS_EVENT, {
          detail: { orderId, status: nextStatus },
        }),
      );
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-4">
      <label className="label !mt-0" htmlFor="status">Order status</label>
      <select
        id="status"
        name="status"
        value={status}
        onChange={(event) => {
          setStatus(event.target.value);
          setSavedStatus(null);
        }}
        className="input capitalize"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s} className="capitalize">
            {s[0].toUpperCase() + s.slice(1)}
          </option>
        ))}
      </select>
      <p className="mt-2 text-[13px] text-muted">
        Cancelling returns the items to stock automatically.
      </p>
      {savedStatus ? (
        <p className="mt-2 text-[13px] font-semibold text-emerald-700" role="status">
          Saved — status is now {savedStatus}.
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn btn-ac mt-4 w-full disabled:opacity-60">
        {pending ? "Saving…" : "Save status"}
      </button>
    </form>
  );
}
