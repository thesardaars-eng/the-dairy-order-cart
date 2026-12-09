import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import neeliRavi from "@/assets/neeli-ravi.jpg.asset.json";
import storyDelivery from "@/assets/story-delivery.jpg.asset.json";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

const TITLE = "The Milk | The Dairy Co.";
const DESCRIPTION =
  "Our story and our process: high-fat buffalo milk from the farms of Mandi Bahauddin, laboratory tested and delivered to your door in Islamabad.";

export const Route = createFileRoute("/the-milk")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TheMilk,
});

function TheMilk() {
  const { t } = useI18n();
  const a = t.about;
  return (
    <>
      <PageHero eyebrow={a.heroEyebrow} title={a.heroTitle} sub={a.heroSub} />

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:py-28">
        <Reveal>
          <div className="relative">
            <img
              src={neeliRavi.url}
              alt={t.article.imageAlt}
              width={960}
              height={1200}
              fetchPriority="high"
              className="aspect-[4/5] w-full rounded-xl object-cover shadow-bloom"
            />
            <div aria-hidden="true" className="absolute -bottom-4 -end-4 -z-10 size-full rounded-xl border border-gold" />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-eyebrow text-gold-deep">{a.storyEyebrow}</p>
          <h2 className="mt-3 text-3xl font-medium text-forest md:text-5xl rtl:text-2xl rtl:md:text-4xl">{a.storyTitle}</h2>
          <div className="mt-6 space-y-5 text-lg text-muted-foreground">
            {a.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <Button asChild variant="outlineForest" size="pill" className="mt-8">
            <Link to="/neeli-ravi">
              {t.article.teaserCta}
              <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
            </Link>
          </Button>
        </Reveal>
      </section>

      <section className="bg-gradient-forest text-cream" aria-labelledby="process-title">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <Reveal>
            <p className="text-eyebrow text-gold">{a.processEyebrow}</p>
            <h2 id="process-title" className="mt-3 text-3xl font-medium md:text-5xl rtl:text-2xl rtl:md:text-4xl">
              {a.processTitle}
            </h2>
          </Reveal>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
            <div aria-hidden="true" className="absolute inset-x-0 top-7 hidden h-px bg-gold/40 md:block" />
            {a.steps.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 0.12} className="relative">
                  <span className="keep-latin relative inline-flex size-14 items-center justify-center rounded-full border border-gold bg-forest font-display text-xl italic text-gold">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 text-2xl">{s.title}</h3>
                  <p className="mt-2 text-cream/75">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:py-28">
        <Reveal>
          <p className="text-eyebrow text-gold-deep">{a.promiseEyebrow}</p>
          <h2 className="mt-3 text-3xl font-medium text-forest md:text-5xl rtl:text-2xl rtl:md:text-4xl">{a.promiseTitle}</h2>
          <ul className="mt-8 space-y-4">
            {a.promises.map((p) => (
              <li key={p} className="flex gap-3 text-lg">
                <span className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-gold text-charcoal">
                  <Check className="size-3.5" aria-hidden="true" />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild variant="forest" size="xl">
              <Link to="/shop">{t.common.shopNow}</Link>
            </Button>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <img
            src={storyDelivery.url}
            alt="Glass bottles of fresh milk in a wooden crate on a doorstep"
            width={1500}
            height={1000}
            loading="lazy"
            className="aspect-[3/2] w-full rounded-xl object-cover shadow-bloom"
          />
        </Reveal>
      </section>
    </>
  );
}
