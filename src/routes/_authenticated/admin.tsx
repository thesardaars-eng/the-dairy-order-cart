import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, Phone as PhoneIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHero } from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { getAdminData, saveProduct, setOrderStatus } from "@/lib/admin.functions";
import { whatsappLink } from "@/lib/contact";
import { useI18n } from "@/lib/i18n";
import { formatRs } from "@/lib/order";
import { ORDER_STATUSES, STOCK_STATUSES, type OrderStatus, type Product, type StockStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Owner dashboard | The Dairy Co." },
      { name: "description", content: "Manage orders, prices and stock for The Dairy Co." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Owner dashboard | The Dairy Co." },
      { property: "og:description", content: "Manage orders, prices and stock for The Dairy Co." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

const selectClass =
  "h-10 rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-gold-deep";

function toIntl(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0092")) return digits.slice(2);
  if (digits.startsWith("92")) return digits;
  return `92${digits.replace(/^0/, "")}`;
}

function ProductRow({ product }: { product: Product }) {
  const { t, pick } = useI18n();
  const queryClient = useQueryClient();
  const save = useServerFn(saveProduct);
  const [price, setPrice] = useState(String(product.price));
  const [stock, setStock] = useState<StockStatus>(product.stock_status);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      toast.success(t.admin.saved);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin"] }),
        queryClient.invalidateQueries({ queryKey: ["products"] }),
      ]);
    },
    onError: () => toast.error(t.admin.failed),
  });
  const parsedPrice = Number(price);
  const valid = Number.isInteger(parsedPrice) && parsedPrice >= 0;
  const dirty = parsedPrice !== product.price || stock !== product.stock_status;
  const name = pick(product.name_en, product.name_ur);

  return (
    <li className="grid gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <div className="flex min-w-0 items-center gap-4">
        <img src={product.image_url} alt="" width={48} height={60} loading="lazy" className="h-15 w-12 shrink-0 rounded-md object-cover" />
        <div className="min-w-0">
          <p className="truncate font-medium text-forest">{name}</p>
          <p className="text-xs text-muted-foreground">{pick(product.unit_en, product.unit_ur)}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs text-muted-foreground">
          {t.admin.price}
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            dir="ltr"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-label={`${t.admin.price}: ${name}`}
            className="keep-latin mt-1 h-10 w-28 bg-card"
          />
        </label>
        <label className="text-xs text-muted-foreground">
          {t.admin.stock}
          <select
            value={stock}
            onChange={(e) => setStock(e.target.value as StockStatus)}
            aria-label={`${t.admin.stock}: ${name}`}
            className={cn(selectClass, "mt-1 block")}
          >
            {STOCK_STATUSES.map((s) => (
              <option key={s} value={s}>{t.shop.stock[s]}</option>
            ))}
          </select>
        </label>
        <Button
          variant="forest"
          disabled={!dirty || !valid || mutation.isPending}
          onClick={() => mutation.mutate({ data: { id: product.id, price: parsedPrice, stock_status: stock } })}
          className="h-10"
        >
          {t.admin.save}
        </Button>
      </div>
    </li>
  );
}

function AdminPage() {
  const { t, pick } = useI18n();
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const load = useServerFn(getAdminData);
  const updateStatus = useServerFn(setOrderStatus);
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ["admin"], queryFn: () => load() });

  const statusMutation = useMutation({
    mutationFn: updateStatus,
    onSuccess: async () => {
      toast.success(t.admin.saved);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: () => toast.error(t.admin.failed),
  });

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  return (
    <>
      <PageHero eyebrow={t.brand} title={t.admin.title}>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="keep-latin text-sm text-cream/70" dir="ltr">{user.email}</span>
          <Button variant="outlineCream" size="pill" onClick={signOut}>{t.admin.signOut}</Button>
        </div>
      </PageHero>

      <section className="mx-auto max-w-6xl px-5 py-12 md:py-16">
        {isPending ? (
          <p className="text-muted-foreground">{t.common.loading}</p>
        ) : isError ? (
          <div>
            <p className="text-destructive">{t.admin.loadFailed}</p>
            <Button variant="forest" className="mt-4" onClick={() => void refetch()}>{t.admin.retry}</Button>
          </div>
        ) : !data.isAdmin ? (
          <div className="max-w-xl rounded-xl border border-gold bg-card p-8 shadow-soft">
            <h2 className="text-2xl font-medium text-forest">{t.admin.notOwnerTitle}</h2>
            <p className="mt-3 text-muted-foreground">{t.admin.notOwnerBody}</p>
            <p className="keep-latin mt-2 font-semibold text-forest" dir="ltr">{user.email}</p>
          </div>
        ) : (
          <Tabs defaultValue="orders">
            <TabsList className="h-auto flex-wrap">
              <TabsTrigger value="orders">{t.admin.orders} <span className="keep-latin ms-1.5">({data.orders.length})</span></TabsTrigger>
              <TabsTrigger value="products">{t.admin.products}</TabsTrigger>
              <TabsTrigger value="messages">{t.admin.messages} <span className="keep-latin ms-1.5">({data.messages.length})</span></TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="mt-6">
              {data.orders.length === 0 ? (
                <p className="text-muted-foreground">{t.admin.noOrders}</p>
              ) : (
                <ul className="space-y-5">
                  {data.orders.map((o) => (
                    <li key={o.id} className="rounded-xl border border-border bg-card p-5 shadow-soft md:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="keep-latin text-xs text-muted-foreground">
                            #{o.id.slice(0, 8).toUpperCase()} · {new Date(o.created_at).toLocaleString("en-PK")}
                          </p>
                          <p className="mt-1 text-lg font-medium text-forest">{o.customer_name}</p>
                          <p className="text-sm text-muted-foreground">{o.address}</p>
                          {o.notes ? <p className="mt-1 text-sm"><span className="text-muted-foreground">{t.admin.notes}:</span> {o.notes}</p> : null}
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="keep-latin text-sm font-medium" dir="ltr">{o.phone}</span>
                            <a href={`tel:${o.phone}`} className="inline-flex h-8 items-center gap-1 rounded-full border border-forest/30 px-3 text-xs text-forest hover:bg-forest hover:text-cream">
                              <PhoneIcon className="size-3" aria-hidden="true" />{t.common.call}
                            </a>
                            <a
                              href={whatsappLink(toIntl(o.phone), `Hello ${o.customer_name}, this is The Dairy Co. about your order #${o.id.slice(0, 8).toUpperCase()}.`)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 items-center gap-1 rounded-full border border-forest/30 px-3 text-xs text-forest hover:bg-forest hover:text-cream"
                            >
                              <MessageCircle className="size-3" aria-hidden="true" />{t.common.whatsapp}
                            </a>
                          </div>
                        </div>
                        <div className="shrink-0 text-end">
                          <p className="keep-latin font-display text-2xl font-semibold text-forest">{formatRs(o.total_amount)}</p>
                          <label className="mt-2 block text-xs text-muted-foreground">
                            {t.admin.statusLabel}
                            <select
                              value={o.status}
                              disabled={statusMutation.isPending}
                              onChange={(e) => statusMutation.mutate({ data: { id: o.id, status: e.target.value as OrderStatus } })}
                              aria-label={`${t.admin.statusLabel} #${o.id.slice(0, 8).toUpperCase()}`}
                              className={cn(selectClass, "mt-1 block")}
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>{t.admin.status[s]}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>
                      <ul className="mt-4 divide-y divide-border border-t border-border text-sm">
                        {o.order_items.map((it) => (
                          <li key={it.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2">
                            <span className="min-w-0">
                              <span className="keep-latin font-semibold">{it.quantity} ×</span>{" "}
                              {it.products ? pick(it.products.name_en, it.products.name_ur) : "—"}
                            </span>
                            <span className="keep-latin tabular-nums">{formatRs(it.price * it.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>

            <TabsContent value="products" className="mt-6">
              <ul className="divide-y divide-border rounded-xl border border-border bg-card px-5 shadow-soft">
                {data.products.map((p) => (
                  <ProductRow key={`${p.id}-${p.price}-${p.stock_status}`} product={p} />
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="messages" className="mt-6">
              {data.messages.length === 0 ? (
                <p className="text-muted-foreground">{t.admin.noMessages}</p>
              ) : (
                <ul className="space-y-4">
                  {data.messages.map((m) => (
                    <li key={m.id} className="rounded-xl border border-border bg-card p-5 shadow-soft">
                      <p className="keep-latin text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString("en-PK")}</p>
                      <p className="mt-1 font-medium text-forest">
                        {m.name} · <span className="keep-latin" dir="ltr">{m.phone}</span>
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-sm">{m.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>
          </Tabs>
        )}
      </section>
    </>
  );
}
