import { Link } from "@tanstack/react-router";
import { MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cartCount, useCart } from "@/lib/cart";
import { PRIMARY_WHATSAPP, whatsappLink } from "@/lib/contact";
import { useI18n } from "@/lib/i18n";
import { buildOrderMessage, formatRs, orderTotal } from "@/lib/order";

export function CartDrawer() {
  const { t, dir, pick } = useI18n();
  const { items, open, setOpen, setQuantity, remove } = useCart();
  const total = orderTotal(items);
  const waText = buildOrderMessage(
    items.map((i) => ({ name: i.name_en, unit: i.unit_en, price: i.price, quantity: i.quantity })),
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side={dir === "rtl" ? "left" : "right"}
        className="flex w-full max-w-full flex-col gap-0 bg-cream p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border px-5 py-5 text-start sm:text-start">
          <SheetTitle className="font-display text-2xl text-forest">{t.cart.title}</SheetTitle>
          <SheetDescription>
            <span className="keep-latin">{cartCount(items)}</span> {t.cart.items}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
            <p className="text-muted-foreground">{t.cart.empty}</p>
            <Button asChild variant="forest" size="pill" onClick={() => setOpen(false)}>
              <Link to="/shop">{t.cart.emptyCta}</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-5">
              {items.map((i) => (
                <li key={i.id} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-4 py-4">
                  <img
                    src={i.image_url}
                    alt=""
                    width={64}
                    height={80}
                    loading="lazy"
                    className="h-20 w-16 rounded-md object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-forest">{pick(i.name_en, i.name_ur)}</p>
                        <p className="text-xs text-muted-foreground">
                          <span className="keep-latin">{formatRs(i.price)}</span> · {pick(i.unit_en, i.unit_ur)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(i.id)}
                        aria-label={`${t.cart.remove}: ${pick(i.name_en, i.name_ur)}`}
                        className="shrink-0 rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-full border border-border bg-card">
                        <button
                          type="button"
                          onClick={() => setQuantity(i.id, i.quantity - 1)}
                          aria-label={t.cart.decrease}
                          className="inline-flex size-9 items-center justify-center rounded-full hover:bg-secondary"
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </button>
                        <span className="keep-latin w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                          {i.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(i.id, i.quantity + 1)}
                          aria-label={t.cart.increase}
                          className="inline-flex size-9 items-center justify-center rounded-full hover:bg-secondary"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="keep-latin font-semibold tabular-nums text-forest">
                        {formatRs(i.price * i.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-3 border-t border-border bg-card px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted-foreground">{t.cart.total}</span>
                <span className="keep-latin font-display text-2xl font-semibold text-forest" data-testid="cart-total">
                  {formatRs(total)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{t.cart.delivery}</p>
              <Button asChild variant="gold" size="xl" className="w-full">
                <a href={whatsappLink(PRIMARY_WHATSAPP, waText)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle aria-hidden="true" />
                  {t.cart.whatsapp}
                </a>
              </Button>
              <Button asChild variant="outlineForest" size="xl" className="w-full" onClick={() => setOpen(false)}>
                <Link to="/order">{t.cart.form}</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
