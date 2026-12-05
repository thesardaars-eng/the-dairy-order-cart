import { MessageCircle, Phone as PhoneIcon } from "lucide-react";
import { GENERAL_WHATSAPP_TEXT, PHONES, whatsappLink } from "@/lib/contact";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The shop's three numbers, each with a Call and a WhatsApp button. */
export function PhoneList({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { t } = useI18n();
  const onDark = tone === "dark";
  const btn = cn(
    "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-all duration-300 hover:scale-105",
    onDark
      ? "border-cream/30 text-cream hover:border-gold hover:bg-gold hover:text-charcoal"
      : "border-forest/30 text-forest hover:bg-forest hover:text-cream",
  );
  return (
    <ul className="space-y-3">
      {PHONES.map((p) => (
        <li key={p.intl} className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="keep-latin min-w-0 font-medium tabular-nums" dir="ltr">
            {p.display}
          </span>
          {p.owner ? (
            <span className={cn("text-xs", onDark ? "text-gold" : "text-gold-deep")}>
              ({t.common.owner})
            </span>
          ) : null}
          <span className="flex shrink-0 gap-2">
            <a href={`tel:+${p.intl}`} className={btn} aria-label={`${t.common.call} ${p.display}`}>
              <PhoneIcon className="size-3.5" aria-hidden="true" />
              {t.common.call}
            </a>
            <a
              href={whatsappLink(p.intl, GENERAL_WHATSAPP_TEXT)}
              target="_blank"
              rel="noopener noreferrer"
              className={btn}
              aria-label={`${t.common.whatsapp} ${p.display}`}
            >
              <MessageCircle className="size-3.5" aria-hidden="true" />
              {t.common.whatsapp}
            </a>
          </span>
        </li>
      ))}
    </ul>
  );
}
