import { motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { formatRs } from "@/lib/order";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { t, pick } = useI18n();
  const add = useCart((s) => s.add);
  const openCart = useCart((s) => s.setOpen);
  const reduce = useReducedMotion();
  const soldOut = product.stock_status === "out_of_stock";
  const name = pick(product.name_en, product.name_ur);

  const onAdd = () => {
    add(product);
    toast.success(`${name} ${t.shop.added}`, {
      action: { label: t.shop.viewCart, onClick: () => openCart(true) },
    });
  };

  return (
    <motion.article
      whileHover={reduce ? {} : { y: -6, scale: 1.015 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft transition-shadow duration-500 hover:shadow-bloom"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
        <img
          src={product.image_url}
          alt={product.name_en}
          width={960}
          height={1200}
          loading="lazy"
          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span
          className={cn(
            "absolute start-3 top-3 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm",
            soldOut
              ? "bg-charcoal/80 text-cream"
              : product.stock_status === "low_stock"
                ? "bg-gold text-charcoal"
                : "bg-cream/90 text-forest",
          )}
        >
          {t.shop.stock[product.stock_status]}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-medium text-forest">{name}</h3>
        <p className="mt-0.5 text-sm text-gold-deep" lang={pick("ur", "en")}>
          <span className={pick("font-urdu", "keep-latin")}>{pick(product.name_ur, product.name_en)}</span>
        </p>
        {compact ? null : (
          <p className="mt-3 text-sm text-muted-foreground">
            {pick(product.description_en, product.description_ur)}
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="min-w-0">
            <span className="keep-latin block font-display text-2xl font-semibold text-forest">
              {formatRs(product.price)}
            </span>
            <span className="text-xs text-muted-foreground">{pick(product.unit_en, product.unit_ur)}</span>
          </p>
          <Button
            variant="forest"
            size="pill"
            disabled={soldOut}
            onClick={onAdd}
            aria-label={`${t.shop.add}: ${name}`}
            className="shrink-0"
          >
            <Plus aria-hidden="true" />
            {t.shop.add}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
