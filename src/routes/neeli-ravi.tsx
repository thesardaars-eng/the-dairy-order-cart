import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import neeliRavi from "@/assets/neeli-ravi.jpg.asset.json";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

const TITLE = "Neeli Ravi buffalo: the black gold of Punjab | The Dairy Co.";
const DESCRIPTION =
  "Where the Neeli Ravi buffalo comes from, how to recognise one by its five white markings, and why its high-fat milk is so thick and creamy.";

const SOURCES = [{ name: "Wikipedia: Nili-Ravi", url: "https://en.wikipedia.org/wiki/Nili-Ravi" }];

export const Route = createFileRoute("/neeli-ravi")({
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
  component: NeeliRavi,
});

function NeeliRavi() {
  const { t } = useI18n();
  const a = t.article;
  return (
    <>
      <PageHero eyebrow={a.eyebrow} title={a.title} sub={a.sub} />

      <article className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.25fr_0.75fr] md:gap-16 md:py-24">
        <div className="space-y-12">
          {a.sections.map((s) => (
            <Reveal key={s.title}>
              <section>
                <h2 className="text-2xl font-medium text-forest md:text-4xl rtl:text-xl rtl:md:text-3xl">{s.title}</h2>
                <div className="mt-5 space-y-5 text-lg text-muted-foreground">
                  {s.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
            </Reveal>
          ))}

          <div className="border-t border-border pt-6 text-sm text-muted-foreground">
            <h2 className="text-eyebrow text-gold-deep">{a.sources}</h2>
            <ul className="mt-3 space-y-2">
              {SOURCES.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="keep-latin inline-flex items-center gap-2 underline underline-offset-4 hover:text-forest"
                  >
                    {s.name}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="md:sticky md:top-28 md:self-start">
          <img
            src={neeliRavi.url}
            alt={a.imageAlt}
            width={960}
            height={1200}
            fetchPriority="high"
            className="aspect-[4/5] w-full rounded-xl object-cover shadow-bloom"
          />
          <dl className="mt-6 divide-y divide-border rounded-xl border border-border bg-card px-6 shadow-soft">
            {a.facts.map((f) => (
              <div key={f.label} className="py-4">
                <dt className="text-eyebrow text-gold-deep">{f.label}</dt>
                <dd className="mt-1 text-lg text-forest">{f.value}</dd>
              </div>
            ))}
          </dl>
          <Button asChild variant="forest" size="xl" className="mt-6 w-full">
            <Link to="/shop">{t.common.shopNow}</Link>
          </Button>
        </aside>
      </article>
    </>
  );
}
