"use client";

import { useState } from "react";
import { Copy, MessageCircle, X } from "lucide-react";

/** Floating WhatsApp button with a manual-number fallback for browsers
 *  (e.g. Samsung Internet) that block opening the WhatsApp app. */
export function WhatsAppFloat({ href }: { href: string | null }) {
  const [showFallback, setShowFallback] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!href) return null;
  const number = href.match(/wa\.me\/(\d+)/)?.[1] ?? "";
  const display = number.startsWith("92") ? `0${number.slice(2)}` : number;

  function openWhatsApp() {
    const isAndroid = /Android/i.test(navigator.userAgent);
    if (!isAndroid) {
      window.open(href!, "_blank", "noreferrer");
      return;
    }
    // Try opening the WhatsApp app directly; if we are still on this
    // page after a moment, the browser blocked it — show the number.
    let left = false;
    const onHide = () => { left = true; };
    document.addEventListener("visibilitychange", onHide, { once: true });
    window.location.href = `intent://send?phone=${number}#Intent;scheme=whatsapp;package=com.whatsapp;end`;
    window.setTimeout(() => {
      document.removeEventListener("visibilitychange", onHide);
      if (!left && !document.hidden) setShowFallback(true);
    }, 1600);
  }

  return (
    <>
      <button
        type="button"
        onClick={openWhatsApp}
        aria-label="Chat with Smart Wearz on WhatsApp"
        className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-[#25d366] p-3.5 sm:bottom-5 sm:right-5 sm:px-5 sm:py-3.5 font-semibold text-white shadow-[0_16px_36px_rgb(37_211_102/.4)] transition hover:-translate-y-1"
      >
        <MessageCircle size={21} className="h-5 w-5 sm:h-[21px] sm:w-[21px]" aria-hidden />
        <span className="hidden sm:inline">WhatsApp us</span>
      </button>
      {showFallback ? (
        <div className="fixed inset-0 z-40 grid place-items-center bg-ink/40 p-4" onClick={() => setShowFallback(false)}>
          <div className="w-full max-w-sm rounded-3xl bg-card p-6 text-center shadow-xl" onClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label="Close" className="float-right text-muted" onClick={() => setShowFallback(false)}>
              <X size={20} aria-hidden />
            </button>
            <MessageCircle size={36} className="mx-auto text-[#25d366]" aria-hidden />
            <h2 className="mt-3 text-lg font-bold">WhatsApp did not open</h2>
            <p className="mt-2 text-sm text-muted">
              Your browser is not allowing WhatsApp to open from here. Please message us
              manually on WhatsApp at this number:
            </p>
            <p className="mt-3 text-2xl font-extrabold tracking-wide">{display}</p>
            <button
              type="button"
              className="btn btn-ac mt-4 w-full"
              onClick={async () => {
                try { await navigator.clipboard.writeText(display); setCopied(true); } catch { /* ignore */ }
              }}
            >
              <Copy size={16} aria-hidden /> {copied ? "Number copied" : "Copy number"}
            </button>
            <a href={href} target="_blank" rel="noreferrer" className="mt-3 block text-sm font-semibold text-accent underline">
              Try opening WhatsApp again
            </a>
          </div>
        </div>
      ) : null}
    </>
  );
}
