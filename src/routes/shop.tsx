import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { useI18n } from "@/lib/i18n";
import { productsQuery } from "@/lib/queries";

const TITLE = "Shop | The Dairy Co.";
const DESCRIPTION =
  "Order fresh buffalo milk, yogurt, butter, desi ghee, paneer, cream, khoya and lassi from The Dairy Co. in Islamabad.";

export const Route = createFileRoute("/shop")({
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
  component: Shop,
  errorComponent: ShopError,
  notFoundComponent: () => null,
});

function ShopError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="bg-gradient-forest px-5 pb-24 pt-40 text-center text-cream">
      <h1 className="text-3xl">Shop</h1>
      <p className="mt-3 text-cream/80">The shop did not load. Please refresh.</p>
    </div>
  );
}

function Shop() {
  const { t } = useI18n();
  const { data: products } = useSuspenseQuery(productsQuery);
  return (
    <>
      <PageHero eyebrow={t.shop.heroEyebrow} title={t.shop.heroTitle} sub={t.shop.heroSub} />
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        {products.length === 0 ? (
          <p className="text-center text-muted-foreground">{t.shop.empty}</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <li key={p.id}>
                <Reveal delay={(i % 3) * 0.08} className="h-full">
                  <ProductCard product={p} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-12 text-center text-sm text-muted-foreground">{t.shop.note}</p>
      </section>
    </>
  );
}
