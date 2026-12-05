import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  sub,
  children,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <section className="bg-gradient-forest text-cream">
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-36 md:pb-20 md:pt-44">
        <p className="text-eyebrow text-gold">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-balance text-4xl font-medium leading-tight md:text-6xl rtl:text-3xl rtl:md:text-5xl">
          {title}
        </h1>
        {sub ? <p className="mt-5 max-w-2xl text-lg text-cream/80">{sub}</p> : null}
        {children}
      </div>
      <div className="hairline-gold" />
    </section>
  );
}
