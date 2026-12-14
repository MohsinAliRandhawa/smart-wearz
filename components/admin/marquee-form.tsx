"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { saveMarqueeLines } from "@/lib/actions";
import { MAX_MARQUEE_LINES, MAX_MARQUEE_LINE_LENGTH } from "@/lib/marquee-lines";

export default function MarqueeForm({ initialLines }: { initialLines: string[] }) {
  const router = useRouter();
  const [lines, setLines] = useState<string[]>(initialLines);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Keep the form in sync with the server value after a refresh,
  // without ever snapping back to old lines after a save.
  const [prevInitialLines, setPrevInitialLines] = useState(initialLines);
  if (prevInitialLines !== initialLines) {
    setPrevInitialLines(initialLines);
    setLines(initialLines);
  }

  function updateLine(index: number, value: string) {
    setLines((current) => current.map((line, i) => (i === index ? value : line)));
    setSaved(false);
    setError(null);
  }

  function addLine() {
    setLines((current) =>
      current.length >= MAX_MARQUEE_LINES ? current : [...current, ""],
    );
    setSaved(false);
    setError(null);
  }

  function removeLine(index: number) {
    setLines((current) =>
      current.length <= 1 ? current : current.filter((_, i) => i !== index),
    );
    setSaved(false);
    setError(null);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await saveMarqueeLines(lines);
      if (result.error) {
        setError(result.error);
        setSaved(false);
        return;
      }
      // Show exactly what was saved and pull fresh server data,
      // so the form and the home page both carry the new lines.
      if (result.lines) setLines(result.lines);
      setError(null);
      setSaved(true);
      router.refresh();
    });
  }

  const preview =
    lines.map((line) => line.trim()).filter(Boolean).join(" ✦ ") || "Your headline";

  return (
    <form onSubmit={onSubmit}>
      <div
        className="marq rounded-xl bg-ink py-2.5 font-display text-[13px] font-semibold text-bg"
        aria-hidden
      >
        <div className="marq-track">{`${preview} ✦ `.repeat(4)}</div>
      </div>

      <div className="mt-5 space-y-3">
        {lines.map((line, index) => (
          <div key={index} className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`marquee-line-${index}`}>
              Headline line {index + 1}
            </label>
            <input
              id={`marquee-line-${index}`}
              value={line}
              maxLength={MAX_MARQUEE_LINE_LENGTH}
              onChange={(event) => updateLine(index, event.target.value)}
              placeholder="e.g. FREE SHIPPING OVER Rs. 8,000"
              className="input !mt-0 flex-1"
            />
            <button
              type="button"
              onClick={() => removeLine(index)}
              disabled={lines.length <= 1}
              aria-label={`Remove line ${index + 1}`}
              className="btn btn-ghost btn-sm shrink-0 disabled:opacity-40"
            >
              <Trash2 size={16} aria-hidden /> Remove
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addLine}
        disabled={lines.length >= MAX_MARQUEE_LINES}
        className="btn btn-ghost btn-sm mt-4 disabled:opacity-40"
      >
        <Plus size={16} aria-hidden /> Add line
      </button>

      {error ? (
        <p className="mt-4 text-sm font-semibold text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p className="mt-4 text-sm font-semibold text-emerald-700" role="status">
          Saved — the home page headline now shows these lines.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="btn btn-ac mt-5 w-full disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Saving…" : "Save headline"}
      </button>
    </form>
  );
}
