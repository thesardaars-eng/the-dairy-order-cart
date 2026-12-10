import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, CalendarClock, MapPin, MessageCircle, Milk, Pause, Play, Truck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import heroPoster from "@/assets/hero-buffalo.jpg.asset.json";
import heroVideo from "@/assets/hero-buffalo.mp4.asset.json";
import neeliRavi from "@/assets/neeli-ravi.jpg.asset.json";
import shopCorner from "@/assets/shop-corner.jpg.asset.json";
import shopEntrance from "@/assets/shop-entrance.jpg.asset.json";
import shopSign from "@/assets/shop-sign.jpg.asset.json";
import { MilkPour } from "@/components/MilkPour";
import { PhoneList } from "@/components/PhoneList";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import {
  ADDRESS,
  GENERAL_WHATSAPP_TEXT,
  MAP_EMBED_URL,
  MAP_LINK_URL,
  PRIMARY_WHATSAPP,
  REGULAR_DELIVERY_WHATSAPP_TEXT,
  whatsappLink,
} from "@/lib/contact";
import { useI18n } from "@/lib/i18n";
import { productsQuery } from "@/lib/queries";

const TITLE = "The Dairy Co. | Fresh buffalo milk delivered in Islamabad";
const DESCRIPTION =
  "From the buffalo, fresh to your glass. Laboratory tested, high-fat milk from Mandi Bahauddin, plus yogurt, butter, desi ghee and paneer. Free delivery within 2 km of F-10 Markaz, Islamabad.";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: HomeError,
  notFoundComponent: () => null,
});

function HomeError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="bg-gradient-forest px-5 pb-24 pt-40 text-center text-cream">
      <h1 className="text-3xl">The Dairy Co.</h1>
      <p className="mt-3 text-cream/80">This page did not load. Please refresh.</p>
    </div>
  );
}

function Hero() {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.pause();
      setPlaying(false);
    }
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <section className="relative isolate flex min-h-svh items-end overflow-hidden bg-forest-deep text-cream">
      <img
        src={heroPoster.url}
        alt=""
        fetchPriority="high"
        width={1792}
        height={1008}
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        poster={heroPoster.url}
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 -z-20 size-full object-cover"
      >
        <source src={heroVideo.url} type="video/mp4" />
      </video>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/55 to-forest-deep/35"
      />

      <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-40 md:pb-32">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
          <p className="text-eyebrow flex items-center gap-2 text-gold">
            <MapPin className="size-3.5" aria-hidden="true" />
            {t.hero.eyebrow}
          </p>
        </div>
        <div className="animate-in fade-in slide-in-from-bottom-4 delay-100 duration-700 fill-mode-both">
          <h1 className="mt-5 max-w-4xl text-5xl font-medium leading-[1.05] sm:text-6xl md:text-8xl rtl:text-4xl rtl:sm:text-5xl rtl:md:text-6xl">
            {t.hero.line1}
            <span className="block italic text-gold rtl:not-italic">{t.hero.line2}</span>
          </h1>
        </div>
        <div className="animate-in fade-in slide-in-from-bottom-4 delay-200 duration-700 fill-mode-both">
          <p className="mt-6 max-w-xl text-lg text-cream/85">{t.hero.sub}</p>
        </div>
        <div className="animate-in fade-in slide-in-from-bottom-4 delay-300 duration-700 fill-mode-both">
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="xl">
              <Link to="/shop">
                {t.common.shopNow}
                <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outlineCream" size="xl">
              <a
                href={whatsappLink(PRIMARY_WHATSAPP, GENERAL_WHATSAPP_TEXT)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle aria-hidden="true" />
                {t.common.orderWhatsApp}
              </a>
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-6 mx-auto flex max-w-6xl items-center justify-between px-5">
        <span className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-cream/70">
          <ArrowDown className="size-3.5 motion-safe:animate-bounce" aria-hidden="true" />
          {t.hero.scroll}
        </span>
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? t.hero.pause : t.hero.play}
          className="inline-flex size-10 items-center justify-center rounded-full border border-cream/40 text-cream backdrop-blur-sm transition-all hover:scale-105 hover:bg-cream hover:text-forest"
        >
          {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}

const DELIVERY_ICONS = [Truck, CalendarClock, Milk];

function Icon({ i }: { i: number }) {
  const C = DELIVERY_ICONS[i] ?? Truck;
  return (
    <span className="inline-flex size-12 items-center justify-center rounded-full border border-gold text-gold">
      <C className="size-5" aria-hidden="true" />
    </span>
  );
}

function Index() {
  const { t, lang } = useI18n();
  const { data: products } = useSuspenseQuery(productsQuery);

  return (
    <>
      <Hero />

      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <div className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border rtl:md:divide-x-reverse">
          {t.values.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.1} className="md:px-10 md:first:ps-0 md:last:pe-0">
              <p className="keep-latin font-display text-4xl italic text-gold-deep">0{i + 1}</p>
              <h2 className="mt-3 text-2xl font-medium text-forest">{v.title}</h2>
              <p className="mt-3 text-muted-foreground">{v.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <MilkPour />

      <section className="py-20 md:py-28" aria-labelledby="highlights-title">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-5">
          <Reveal>
            <p className="text-eyebrow text-gold-deep">{t.highlights.eyebrow}</p>
            <h2 id="highlights-title" className="mt-3 text-3xl font-medium text-forest md:text-5xl rtl:text-2xl rtl:md:text-4xl">
              {t.highlights.title}
            </h2>
            <p className="mt-3 max-w-xl text-muted-foreground">{t.highlights.sub}</p>
          </Reveal>
          <Button asChild variant="outlineForest" size="pill">
            <Link to="/shop">
              {t.common.viewAll}
              <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <ul
          className="no-scrollbar mx-auto mt-10 flex max-w-6xl snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-8 pt-2"
          aria-label={t.highlights.title}
        >
          {products.map((p) => (
            <li key={p.id} className="w-[76vw] max-w-72 shrink-0 snap-start sm:w-72">
              <ProductCard product={p} compact />
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-gradient-forest text-cream" aria-labelledby="delivery-title">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <p className="text-eyebrow text-gold">{t.delivery.eyebrow}</p>
              <h2 id="delivery-title" className="mt-3 text-3xl font-medium md:text-5xl rtl:text-2xl rtl:md:text-4xl">
                {t.delivery.title}
              </h2>
              <p className="mt-3 max-w-xl text-cream/80">{t.delivery.sub}</p>
            </Reveal>
            <Button asChild variant="gold" size="pill">
              <a
                href={whatsappLink(PRIMARY_WHATSAPP, REGULAR_DELIVERY_WHATSAPP_TEXT)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle aria-hidden="true" />
                {t.delivery.cta}
              </a>
            </Button>
          </div>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {t.delivery.items.map((item, i) => (
              <li key={item.title}>
                <Reveal delay={i * 0.1} className="h-full rounded-xl border border-gold/35 bg-cream/5 p-7">
                  <Icon i={i} />
                  <h3 className="mt-5 text-2xl">{item.title}</h3>
                  <p className="mt-2 text-cream/75">{item.body}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:py-28">
        <Reveal>
          <div className="relative">
            <img
              src={neeliRavi.url}
              alt={t.article.imageAlt}
              width={960}
              height={1200}
              loading="lazy"
              className="aspect-[4/5] w-full rounded-xl object-cover shadow-bloom"
            />
            <div aria-hidden="true" className="absolute -bottom-4 -end-4 -z-10 size-full rounded-xl border border-gold" />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-eyebrow text-gold-deep">{t.article.teaserEyebrow}</p>
          <h2 className="mt-3 text-3xl font-medium text-forest md:text-5xl rtl:text-2xl rtl:md:text-4xl">{t.article.title}</h2>
          <p className="mt-5 text-lg text-muted-foreground">{t.article.teaserBody}</p>
          <Button asChild variant="forest" size="xl" className="mt-8">
            <Link to="/neeli-ravi">
              {t.article.teaserCta}
              <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
            </Link>
          </Button>
        </Reveal>
      </section>

      <section className="bg-secondary py-20 md:py-28" aria-labelledby="store-title">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 md:grid-cols-[0.9fr_1.1fr] md:gap-12">
          <Reveal className="flex flex-col justify-center">
            <p className="text-eyebrow text-gold-deep">{t.store.eyebrow}</p>
            <h2 id="store-title" className="mt-3 text-3xl font-medium text-forest md:text-5xl rtl:text-2xl rtl:md:text-4xl">
              {t.store.title}
            </h2>
            <p className="mt-3 text-muted-foreground">{t.store.sub}</p>
            <div className="mt-8 rounded-xl border border-border bg-card p-6 shadow-soft">
              <h3 className="text-eyebrow text-gold-deep">{t.store.addressLabel}</h3>
              <address className="mt-2 not-italic text-forest">{ADDRESS[lang]}</address>
              <Button asChild variant="outlineForest" size="pill" className="mt-4">
                <a href={MAP_LINK_URL} target="_blank" rel="noopener noreferrer">
                  <MapPin aria-hidden="true" />
                  {t.common.directions}
                </a>
              </Button>
              <h3 className="mt-7 text-eyebrow text-gold-deep">{t.store.phonesLabel}</h3>
              <div className="mt-3 text-sm">
                <PhoneList tone="light" />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="h-full min-h-96 overflow-hidden rounded-xl border-4 border-forest bg-forest p-1 shadow-bloom">
              <iframe
                title={t.store.mapTitle}
                src={MAP_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="size-full min-h-96 rounded-md border-0 sepia-[0.2] saturate-[0.85]"
                allowFullScreen
              />
            </div>
          </Reveal>
        </div>
        <Reveal className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-4 px-5 md:mt-12 md:gap-6">
          <img
            src={shopCorner.url}
            alt={t.store.photos.corner}
            width={1600}
            height={2000}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-xl object-cover shadow-soft"
          />
          <img
            src={shopSign.url}
            alt={t.store.photos.sign}
            width={1600}
            height={1280}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-xl object-cover shadow-soft"
          />
          <img
            src={shopEntrance.url}
            alt={t.store.photos.entrance}
            width={2000}
            height={684}
            loading="lazy"
            className="col-span-2 aspect-[2000/684] w-full rounded-xl object-cover shadow-soft"
          />
        </Reveal>
      </section>

      <section className="bg-gradient-forest text-cream">
        <div className="mx-auto max-w-3xl px-5 py-20 text-center md:py-28">
          <Reveal>
            <h2 className="text-balance text-3xl font-medium md:text-5xl rtl:text-2xl rtl:md:text-4xl">{t.cta.title}</h2>
            <p className="mx-auto mt-4 max-w-xl text-cream/80">{t.cta.sub}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild variant="gold" size="xl">
                <Link to="/shop">{t.common.shopNow}</Link>
              </Button>
              <Button asChild variant="outlineCream" size="xl">
                <Link to="/the-milk">{t.common.learnMore}</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
