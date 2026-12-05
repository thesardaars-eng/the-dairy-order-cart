import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHero } from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/lib/cart";
import { PRIMARY_WHATSAPP, whatsappLink } from "@/lib/contact";
import { useI18n } from "@/lib/i18n";
import { buildOrderMessage, contactSchema, formatRs, orderSchema, orderTotal } from "@/lib/order";
import { placeOrder, sendContact } from "@/lib/shop.functions";

const TITLE = "Order | The Dairy Co.";
const DESCRIPTION =
  "Place your order for home delivery in Islamabad, or message The Dairy Co. on WhatsApp.";

export const Route = createFileRoute("/order")({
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
  component: OrderPage,
});

type ErrorKey = "invalid_name" | "invalid_phone" | "invalid_address" | "invalid_message" | "empty_cart";
type FieldErrors = Partial<Record<string, ErrorKey>>;

function firstErrors(issues: readonly { path: PropertyKey[]; message: string }[]): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? "");
    if (!(field in out)) out[field] = issue.message as ErrorKey;
  }
  return out;
}

function FieldError({ id, code }: { id: string; code: ErrorKey | undefined }) {
  const { t } = useI18n();
  if (!code) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-destructive">
      {t.order.errors[code] ?? t.order.errors.failed}
    </p>
  );
}

function OrderForm() {
  const { t, pick } = useI18n();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const submit = useServerFn(placeOrder);
  const [form, setForm] = useState({ customer_name: "", phone: "", address: "", notes: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [done, setDone] = useState<{ id: string; total: number } | null>(null);
  const total = orderTotal(items);

  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (result) => {
      if (result.ok) {
        setDone({ id: result.id, total: result.total });
        clear();
        toast.success(t.order.successToast);
      } else {
        toast.error(t.order.errors[result.error]);
      }
    },
    onError: () => toast.error(t.order.errors.failed),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = orderSchema.safeParse({
      ...form,
      items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
    });
    if (!parsed.success) {
      const errs = firstErrors(parsed.error.issues);
      setErrors(errs);
      if (errs["items"]) toast.error(t.order.errors.empty_cart);
      return;
    }
    setErrors({});
    mutation.mutate({ data: parsed.data });
  };

  if (done) {
    return (
      <div className="rounded-xl border border-gold bg-card p-8 text-center shadow-bloom md:p-12" role="status">
        <CheckCircle2 className="mx-auto size-12 text-forest" aria-hidden="true" />
        <h2 className="mt-5 text-3xl font-medium text-forest">{t.order.successTitle}</h2>
        <p className="mt-3 text-muted-foreground">
          {t.order.successBody}{" "}
          <span className="keep-latin font-semibold text-forest" data-testid="order-ref">
            #{done.id.slice(0, 8).toUpperCase()}
          </span>
        </p>
        <p className="keep-latin mt-2 font-display text-2xl text-forest">{formatRs(done.total)}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild variant="gold" size="xl">
            <a
              href={whatsappLink(
                PRIMARY_WHATSAPP,
                `Hello, I just placed order #${done.id.slice(0, 8).toUpperCase()} on your website.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle aria-hidden="true" />
              {t.order.confirmWhatsApp}
            </a>
          </Button>
          <Button asChild variant="outlineForest" size="xl">
            <Link to="/shop">{t.order.newOrder}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const waText = buildOrderMessage(
    items.map((i) => ({ name: i.name_en, unit: i.unit_en, price: i.price, quantity: i.quantity })),
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
      <form onSubmit={onSubmit} noValidate className="rounded-xl border border-border bg-card p-6 shadow-soft md:p-8">
        <h2 className="text-2xl font-medium text-forest">{t.order.formTitle}</h2>
        <div className="mt-6 space-y-5">
          <div>
            <Label htmlFor="o-name">{t.order.name}</Label>
            <Input
              id="o-name"
              autoComplete="name"
              maxLength={100}
              value={form.customer_name}
              onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
              aria-invalid={Boolean(errors["customer_name"])}
              aria-describedby="o-name-err"
              className="mt-1.5 h-11"
            />
            <FieldError id="o-name-err" code={errors["customer_name"]} />
          </div>
          <div>
            <Label htmlFor="o-phone">{t.order.phone}</Label>
            <Input
              id="o-phone"
              type="tel"
              inputMode="tel"
              dir="ltr"
              autoComplete="tel"
              maxLength={20}
              placeholder={t.order.phoneHint}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              aria-invalid={Boolean(errors["phone"])}
              aria-describedby="o-phone-err"
              className="keep-latin mt-1.5 h-11 rtl:text-end"
            />
            <FieldError id="o-phone-err" code={errors["phone"]} />
          </div>
          <div>
            <Label htmlFor="o-address">{t.order.address}</Label>
            <Textarea
              id="o-address"
              autoComplete="street-address"
              rows={3}
              maxLength={500}
              placeholder={t.order.addressHint}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              aria-invalid={Boolean(errors["address"])}
              aria-describedby="o-address-err"
              className="mt-1.5"
            />
            <FieldError id="o-address-err" code={errors["address"]} />
          </div>
          <div>
            <Label htmlFor="o-notes">{t.order.notes}</Label>
            <Textarea
              id="o-notes"
              rows={2}
              maxLength={500}
              placeholder={t.order.notesHint}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="mt-1.5"
            />
          </div>
        </div>
        <Button
          type="submit"
          variant="forest"
          size="xl"
          className="mt-8 w-full"
          disabled={mutation.isPending || items.length === 0}
        >
          {mutation.isPending ? t.order.submitting : t.order.submit}
        </Button>
      </form>

      <aside className="h-fit rounded-xl border border-border bg-secondary p-6 md:p-8" aria-labelledby="summary-title">
        <h2 id="summary-title" className="text-2xl font-medium text-forest">{t.order.summary}</h2>
        {items.length === 0 ? (
          <div className="mt-5">
            <p className="font-medium text-forest">{t.order.emptyTitle}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t.order.emptyBody}</p>
            <Button asChild variant="forest" size="pill" className="mt-5">
              <Link to="/shop">{t.cart.emptyCta}</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="mt-5 divide-y divide-border">
              {items.map((i) => (
                <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="keep-latin font-semibold">{i.quantity} ×</span> {pick(i.name_en, i.name_ur)}
                    <span className="block text-xs text-muted-foreground">{pick(i.unit_en, i.unit_ur)}</span>
                  </span>
                  <span className="keep-latin shrink-0 font-medium tabular-nums">{formatRs(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-baseline justify-between border-t border-forest/20 pt-4">
              <span className="text-sm text-muted-foreground">{t.cart.total}</span>
              <span className="keep-latin font-display text-2xl font-semibold text-forest">{formatRs(total)}</span>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">{t.order.or}</p>
            <Button asChild variant="gold" size="pill" className="mt-2 w-full">
              <a href={whatsappLink(PRIMARY_WHATSAPP, waText)} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                {t.cart.whatsapp}
              </a>
            </Button>
          </>
        )}
      </aside>
    </div>
  );
}

function ContactForm() {
  const { t } = useI18n();
  const submit = useServerFn(sendContact);
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [errors, setErrors] = useState<FieldErrors>({});

  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (result) => {
      if (result.ok) {
        toast.success(t.contact.success);
        setForm({ name: "", phone: "", message: "" });
      } else {
        toast.error(t.contact.failed);
      }
    },
    onError: () => toast.error(t.contact.failed),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    mutation.mutate({ data: parsed.data });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <div>
        <Label htmlFor="c-name">{t.contact.name}</Label>
        <Input
          id="c-name"
          autoComplete="name"
          maxLength={100}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          aria-invalid={Boolean(errors["name"])}
          aria-describedby="c-name-err"
          className="mt-1.5 h-11 bg-card"
        />
        <FieldError id="c-name-err" code={errors["name"]} />
      </div>
      <div>
        <Label htmlFor="c-phone">{t.contact.phone}</Label>
        <Input
          id="c-phone"
          type="tel"
          inputMode="tel"
          dir="ltr"
          autoComplete="tel"
          maxLength={20}
          placeholder={t.order.phoneHint}
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          aria-invalid={Boolean(errors["phone"])}
          aria-describedby="c-phone-err"
          className="keep-latin mt-1.5 h-11 bg-card rtl:text-end"
        />
        <FieldError id="c-phone-err" code={errors["phone"]} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="c-message">{t.contact.message}</Label>
        <Textarea
          id="c-message"
          rows={4}
          maxLength={1000}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          aria-invalid={Boolean(errors["message"])}
          aria-describedby="c-message-err"
          className="mt-1.5 bg-card"
        />
        <FieldError id="c-message-err" code={errors["message"]} />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" variant="forest" size="xl" disabled={mutation.isPending}>
          {mutation.isPending ? t.contact.sending : t.contact.send}
        </Button>
      </div>
    </form>
  );
}

function OrderPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHero eyebrow={t.order.heroEyebrow} title={t.order.heroTitle} sub={t.order.heroSub} />
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <OrderForm />
      </section>
      <section className="bg-secondary" aria-labelledby="contact-title">
        <div className="mx-auto max-w-3xl px-5 py-16 md:py-24">
          <p className="text-eyebrow text-gold-deep">{t.contact.eyebrow}</p>
          <h2 id="contact-title" className="mt-3 text-3xl font-medium text-forest md:text-4xl rtl:text-2xl rtl:md:text-3xl">
            {t.contact.title}
          </h2>
          <p className="mb-8 mt-3 text-muted-foreground">{t.contact.sub}</p>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
