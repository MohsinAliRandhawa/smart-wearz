"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowRight, Banknote, Layers, Star } from "lucide-react";

export type HeroSwatch = { name: string; slug: string; color: string; imageUrl: string };

export function Hero({ swatches }: { swatches: HeroSwatch[] }) {
  const [active, setActive] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const sceneRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const current = swatches[active] ?? swatches[0];

  // Gentle scroll-linked rotation, like the original template.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const stage = stageRef.current;
        if (stage && window.scrollY < 700 && !stage.dataset.hovering) {
          stage.style.transform = `rotateY(${window.scrollY * 0.05}deg) rotateX(${window.scrollY * -0.018}deg)`;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function onMove(event: MouseEvent<HTMLDivElement>) {
    const scene = sceneRef.current;
    const stage = stageRef.current;
    if (!scene || !stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    const rect = scene.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    stage.dataset.hovering = "1";
    stage.style.transform = `rotateY(${x * 34}deg) rotateX(${-y * 24}deg)`;
  }

  function onLeave() {
    const stage = stageRef.current;
    if (stage) {
      delete stage.dataset.hovering;
      stage.style.transform = "";
    }
  }

  return (
    <section className="relative isolate overflow-hidden">
      <div className="blob left-[-80px] top-10 h-[340px] w-[340px] bg-[#8b8bff]" aria-hidden />
      <div className="blob right-[-40px] top-[120px] h-[300px] w-[300px] bg-[#ffb199]" aria-hidden />
      <div className="blob bottom-[-40px] left-[42%] h-[240px] w-[240px] bg-[#a8e6cf]" aria-hidden />
      <div className="bgtxt" aria-hidden>SMART WEARZ</div>

      <div className="mx-auto grid max-w-[1180px] items-center gap-6 px-4 pb-10 pt-8 sm:gap-8 sm:px-5 sm:pb-16 sm:pt-12 lg:min-h-[640px] lg:grid-cols-2 lg:pt-16">
        <div className="text-center lg:text-left">
          <span className="inline-block rounded-full border border-line bg-card px-3 py-1 text-xs sm:px-3.5 sm:py-1.5 sm:text-[13px] font-medium">
            ✦ New Season Collection
          </span>
          <h1 className="mt-4 text-[36px] sm:mt-5 sm:text-[clamp(42px,6.5vw,74px)] font-extrabold leading-[1.02]">
            <span className="hero-line">
              Wear the{" "}
              <em className="bg-gradient-to-br from-accent to-accent2 bg-clip-text not-italic text-transparent">
                calm
              </em>
              .
            </span>
            <br />
            <span className="hero-line d2">Own the day.</span>
          </h1>
          <p className="hero-fade mx-auto mt-4 max-w-[470px] text-[15px] leading-relaxed sm:mt-5 sm:text-lg text-muted lg:mx-0">
            Heavyweight 300+ GSM fleece hoodies, cut for comfort and made to last.
            Soft inside, sharp outside.
          </p>
          <div className="hero-fade mt-6 flex flex-wrap sm:mt-7 items-center justify-center gap-3 lg:justify-start">
            <Link href="/shop" className="btn btn-ac">
              Shop Hoodies <ArrowRight size={18} className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
            </Link>
            <Link href="/size-guide" className="btn btn-ghost">
              Find your size
            </Link>
          </div>
          {swatches.length > 0 ? (
            <div className="hero-fade mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5 sm:mt-8 sm:gap-3.5 lg:justify-start">
              <span className="text-[13px] text-muted">Pick a colour</span>
              <div className="flex gap-2.5">
                {swatches.map((swatch, i) => (
                  <button
                    key={swatch.slug}
                    type="button"
                    title={swatch.name}
                    aria-label={`Preview ${swatch.name}`}
                    aria-pressed={active === i}
                    onClick={() => {
                      setActive(i);
                      setPopKey((k) => k + 1);
                    }}
                    className={`h-[18px] w-[18px] rounded-full sm:h-4 sm:w-4 border-2 border-card shadow-[0_0_0_1px_var(--color-line)] transition hover:scale-125 ${
                      active === i ? "shadow-[0_0_0_2px_var(--color-ink)]" : ""
                    }`}
                    style={{ background: swatch.color }}
                  />
                ))}
              </div>
              {current ? (
                <Link
                  href={`/products/${current.slug}`}
                  className="max-w-[150px] truncate text-[13px] font-semibold text-accent hover:underline sm:max-w-none sm:text-sm"
                >
                  {current.name}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        <div
          ref={sceneRef}
          className="scene mx-auto grid h-[330px] w-full max-w-[520px] place-items-center sm:h-[520px]"
          onMouseMove={onMove}
          onMouseLeave={onLeave}
        >
          <div ref={stageRef} className="stage h-[min(82vw,430px)] w-[min(82vw,430px)]">
            <div className="disc" aria-hidden />
            <div className="ring" aria-hidden />
            <div className="ring ring2" aria-hidden />
            {current ? (
              <Link key={popKey} href={`/products/${current.slug}`} className="hero-hoodie pop block" aria-label={`Open ${current.name}`}>
                <Image
                  src={current.imageUrl}
                  alt={`${current.name} hoodie`}
                  width={800}
                  height={800}
                  priority
                  className="h-full w-full rounded-[24px] object-cover sm:rounded-[36px]"
                />
              </Link>
            ) : null}
            <div className="chip ch2 inline-flex items-center gap-1.5">
              <Layers size={14} className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden /> 300+ GSM Fleece
            </div>
            <div className="chip ch3 inline-flex items-center gap-1.5">
              <Banknote size={15} className="h-3 w-3 sm:h-[15px] sm:w-[15px]" aria-hidden /> COD Available
            </div>
            <div className="cube cube1" aria-hidden>
              <i /><i /><i /><i /><i /><i />
            </div>
            <div className="cube cube2" aria-hidden>
              <i /><i /><i /><i /><i /><i />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
