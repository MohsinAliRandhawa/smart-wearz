"use client";

import { useEffect, useState } from "react";

export const ORDER_STATUS_EVENT = "smart-wearz:order-status-changed";

export default function OrderStatusBadge({
  orderId,
  initialStatus,
}: {
  orderId: string;
  initialStatus: string;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [prevInitial, setPrevInitial] = useState(initialStatus);
  if (prevInitial !== initialStatus) {
    setPrevInitial(initialStatus);
    setStatus(initialStatus);
  }

  useEffect(() => {
    function onChange(event: Event) {
      const detail = (event as CustomEvent<{ orderId: string; status: string }>).detail;
      if (detail?.orderId === orderId) setStatus(detail.status);
    }
    window.addEventListener(ORDER_STATUS_EVENT, onChange);
    return () => window.removeEventListener(ORDER_STATUS_EVENT, onChange);
  }, [orderId]);

  return (
    <span className="rounded-full bg-sel px-3.5 py-1.5 font-bold capitalize text-accent">
      {status}
    </span>
  );
}
