import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const H = 420;
const EMPTY_Y = 384;
const FULL_Y = 80;
const GLASS = "M62 46 L238 46 L216 366 Q214 382 198 382 L102 382 Q86 382 84 366 Z";

function surfacePath(level: number, amp: number, phase: number, tilt: number): string {
  let d = `M30 ${H}`;
  for (let x = 30; x <= 270; x += 8) {
    const y =
      level +
      amp * Math.sin(x * 0.045 + phase) +
      amp * 0.45 * Math.sin(x * 0.11 - phase * 1.4) +
      tilt * (x - 150);
    d += ` L${x} ${y.toFixed(2)}`;
  }
  return `${d} L270 ${H} Z`;
}

/**
 * Scroll-driven pour. The fill level follows scroll progress through a damped follower, and the
 * surface behaves like a liquid: scroll speed tilts it on a spring and raises the ripple height,
 * both of which settle when scrolling stops.
 */
export function MilkPour() {
  const { t } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const milkRef = useRef<SVGPathElement>(null);
  const streamRef = useRef<SVGRectElement>(null);
  const splashRef = useRef<SVGEllipseElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const milk = milkRef.current;
    if (!section || !milk) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setStep(2);
      milk.setAttribute("d", surfacePath(FULL_Y, 0, 0, 0));
      if (pctRef.current) pctRef.current.textContent = "100";
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const s = { target: 0, p: 0, vel: 0, tilt: 0, tiltV: 0, amp: 1.5, phase: 0, step: 0 };

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        s.target = self.progress;
        s.vel = self.getVelocity();
      },
    });

    const tick = () => {
      const gap = s.target - s.p;
      s.p += gap * 0.09;
      const pouring = gap > 0.003 && s.p < 0.985;

      const targetTilt = gsap.utils.clamp(-0.07, 0.07, -s.vel * 0.00003);
      s.tiltV += (targetTilt - s.tilt) * 0.09;
      s.tiltV *= 0.86;
      s.tilt += s.tiltV;

      const targetAmp = 1.2 + Math.min(7, Math.abs(s.vel) * 0.003) + (pouring ? 2.5 : 0);
      s.amp += (targetAmp - s.amp) * 0.07;
      s.phase += 0.045 + s.amp * 0.012;
      s.vel *= 0.9;

      const level = EMPTY_Y - s.p * (EMPTY_Y - FULL_Y);
      milk.setAttribute("d", surfacePath(level, s.amp, s.phase, s.tilt));

      const stream = streamRef.current;
      if (stream) {
        const w = 9 + Math.sin(s.phase * 2.1) * 1.5;
        stream.setAttribute("x", String(150 - w / 2));
        stream.setAttribute("width", String(w));
        stream.setAttribute("height", String(Math.max(0, level + 4)));
        stream.style.opacity = pouring ? "1" : "0";
      }
      const splash = splashRef.current;
      if (splash) {
        splash.setAttribute("cy", String(level));
        splash.setAttribute("rx", String(16 + Math.sin(s.phase * 3) * 4));
        splash.style.opacity = pouring ? "0.9" : "0";
      }
      if (pctRef.current) pctRef.current.textContent = String(Math.round(s.p * 100));

      const next = s.p < 0.34 ? 0 : s.p < 0.68 ? 1 : 2;
      if (next !== s.step) {
        s.step = next;
        setStep(next);
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      trigger.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="pour-title"
      className={cn("relative bg-gradient-forest text-cream", still ? "" : "h-[320vh]")}
    >
      <div
        className={cn(
          "mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-6 px-5 md:grid-cols-2 md:gap-12",
          still ? "py-24" : "sticky top-0 h-screen grid-rows-[auto_minmax(0,1fr)] py-24 md:grid-rows-1",
        )}
      >
        <div>
          <p className="text-eyebrow text-gold">{t.pour.eyebrow}</p>
          <h2 id="pour-title" className="mt-3 text-balance text-3xl font-medium leading-tight md:text-5xl rtl:text-2xl rtl:md:text-4xl">
            {t.pour.title}
          </h2>
          <ol className="mt-6 space-y-4 md:mt-10 md:space-y-6">
            {t.pour.steps.map((item, i) => (
              <li
                key={item.title}
                className={cn(
                  "border-s-2 ps-5 transition-all duration-700",
                  i === step ? "border-gold opacity-100" : "border-cream/15 opacity-40",
                  i === step ? "" : "max-md:hidden",
                )}
              >
                <p className="font-display text-xl md:text-2xl">{item.title}</p>
                <p className="mt-1 text-sm text-cream/75 md:text-base">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative flex h-full min-h-0 flex-col items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-3xl"
          />
          <svg
            viewBox={`0 0 300 ${H}`}
            role="img"
            aria-label={t.pour.title}
            className="relative h-full max-h-[62vh] w-auto drop-shadow-2xl"
          >
            <defs>
              <clipPath id="pour-glass-clip">
                <path d={GLASS} />
              </clipPath>
              <linearGradient id="pour-glass-stroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="white" stopOpacity="0.95" />
                <stop offset="0.5" stopColor="var(--gold)" stopOpacity="0.55" />
                <stop offset="1" stopColor="white" stopOpacity="0.35" />
              </linearGradient>
              <linearGradient id="pour-milk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="white" />
                <stop offset="1" stopColor="var(--cream)" />
              </linearGradient>
              <linearGradient id="pour-stream" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="46">
                <stop offset="0" stopColor="white" stopOpacity="0" />
                <stop offset="1" stopColor="white" stopOpacity="1" />
              </linearGradient>
              <linearGradient id="pour-glass-body" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="white" stopOpacity="0.16" />
                <stop offset="0.5" stopColor="white" stopOpacity="0.04" />
                <stop offset="1" stopColor="white" stopOpacity="0.12" />
              </linearGradient>
              <filter id="pour-soft" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>

            <ellipse cx="150" cy="398" rx="92" ry="9" fill="black" opacity="0.35" filter="url(#pour-soft)" />
            <rect
              ref={streamRef}
              x="145.5"
              y="0"
              width="9"
              height="0"
              fill="url(#pour-stream)"
              style={{ opacity: 0, transition: "opacity 0.35s ease" }}
            />
            <path d={GLASS} fill="url(#pour-glass-body)" />
            <g clipPath="url(#pour-glass-clip)">
              <path ref={milkRef} d={surfacePath(EMPTY_Y, 0, 0, 0)} fill="url(#pour-milk)" />
              <ellipse
                ref={splashRef}
                cx="150"
                cy={EMPTY_Y}
                rx="16"
                ry="4"
                fill="white"
                style={{ opacity: 0, transition: "opacity 0.35s ease" }}
              />
              <rect x="60" y="370" width="180" height="14" fill="white" opacity="0.12" />
            </g>
            <path d="M80 70 L96 340" stroke="white" strokeOpacity="0.4" strokeWidth="6" strokeLinecap="round" />
            <path d="M222 74 L210 250" stroke="white" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />
            <path d={GLASS} fill="none" stroke="url(#pour-glass-stroke)" strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="150" cy="46" rx="88" ry="7" fill="none" stroke="white" strokeOpacity="0.5" strokeWidth="1.5" />
          </svg>
          <p className="mt-4 text-sm text-cream/70">
            <span ref={pctRef} className="keep-latin font-display text-2xl text-gold">0</span>
            <span className="keep-latin text-gold">%</span> {t.pour.filled}
          </p>
        </div>
      </div>
    </section>
  );
}
