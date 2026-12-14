"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Mail } from "lucide-react";

export function Newsletter() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    // Local demo list until a real email provider is connected at publish time.
    try {
      const raw = localStorage.getItem("smart-wearz-newsletter");
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(email)) list.push(email);
      localStorage.setItem("smart-wearz-newsletter", JSON.stringify(list));
    } catch {
      // Storage may be unavailable; the signup still confirms on screen.
    }
    setError("");
    setDone(true);
  }

  if (done) {
    return (
      <p className="inline-flex flex-wrap items-center justify-center gap-2 text-center font-semibold text-accent" role="status">
        <CheckCircle2 size={20} className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden /> You are on the list. Welcome to Smart Wearz.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row" noValidate>
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        className="input flex-1"
      />
      <button type="submit" className="btn btn-ac w-full shrink-0 sm:w-auto">
        <Mail size={17} className="h-4 w-4 sm:h-[17px] sm:w-[17px]" aria-hidden /> Join
      </button>
      {error ? (
        <p className="text-sm font-medium text-red-700 sm:absolute" role="alert">{error}</p>
      ) : null}
    </form>
  );
}
