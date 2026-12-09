import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Logo } from "@/components/Logo";
import { PhoneList } from "@/components/PhoneList";
import { ADDRESS, MAP_LINK_URL } from "@/lib/contact";
import { useI18n } from "@/lib/i18n";

export function SiteFooter() {
  const { t, lang } = useI18n();
  return (
    <footer className="bg-forest text-cream">
      <div className="hairline-gold" />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.2fr_0.8fr_1.4fr]">
        <div>
          <div className="flex items-center gap-4">
            <Logo size={72} className="size-18" />
            <div>
              <p className="font-display text-2xl">{t.brand}</p>
              <p className="mt-1 text-eyebrow text-gold">{t.tagline}</p>
            </div>
          </div>
          <p className="mt-6 max-w-xs text-sm text-cream/75">{t.hero.sub}</p>
        </div>

        <nav aria-label={t.footer.quick}>
          <h2 className="text-eyebrow text-gold">{t.footer.quick}</h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link to="/" className="transition-colors hover:text-gold">{t.nav.home}</Link></li>
            <li><Link to="/the-milk" className="transition-colors hover:text-gold">{t.nav.milk}</Link></li>
            <li><Link to="/neeli-ravi" className="transition-colors hover:text-gold">{t.article.footerLink}</Link></li>
            <li><Link to="/shop" className="transition-colors hover:text-gold">{t.nav.shop}</Link></li>
            <li><Link to="/order" className="transition-colors hover:text-gold">{t.nav.order}</Link></li>
            <li><Link to="/admin" className="text-cream/60 transition-colors hover:text-gold">{t.footer.owner}</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="text-eyebrow text-gold">{t.footer.contact}</h2>
          <a
            href={MAP_LINK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex gap-3 text-sm transition-colors hover:text-gold"
          >
            <MapPin className="mt-1 size-4 shrink-0 text-gold" aria-hidden="true" />
            <address className="not-italic">{ADDRESS[lang]}</address>
          </a>
          <div className="mt-6 text-sm">
            <PhoneList tone="dark" />
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <p className="mx-auto max-w-6xl px-5 py-6 text-xs text-cream/60">
          © <span className="keep-latin">{new Date().getFullYear()}</span> {t.brand} {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
