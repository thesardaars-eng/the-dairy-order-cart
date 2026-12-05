import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cartCount, useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/", key: "home" },
  { to: "/the-milk", key: "milk" },
  { to: "/shop", key: "shop" },
  { to: "/order", key: "order" },
] as const;

export function SiteHeader() {
  const { t, toggle, dir } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const count = useCart((s) => cartCount(s.items));
  const openCart = useCart((s) => s.setOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const iconBtn = cn(
    "relative inline-flex size-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 hover:scale-105",
    scrolled
      ? "border-forest/20 text-forest hover:bg-forest hover:text-cream"
      : "border-cream/30 text-cream hover:bg-cream hover:text-forest",
  );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-500",
        scrolled
          ? "border-b border-border bg-cream/95 text-charcoal shadow-soft backdrop-blur-md"
          : "bg-transparent text-cream",
      )}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
        <Link to="/" className="flex min-w-0 items-center gap-3" aria-label={t.brand}>
          <Logo size={44} className="size-11 shrink-0" />
          <span className="min-w-0">
            <span className="block truncate font-display text-lg font-semibold leading-none tracking-wide">
              {t.brand}
            </span>
            <span
              className={cn(
                "mt-1 hidden truncate text-[0.65rem] font-medium uppercase tracking-[0.22em] sm:block",
                scrolled ? "text-gold-deep" : "text-gold",
              )}
            >
              {t.tagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="group relative py-2 text-sm font-medium tracking-wide"
              activeProps={{ "aria-current": "page" }}
            >
              {t.nav[l.key]}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-center scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={t.lang.label}
            className={cn(iconBtn, "w-auto px-3.5 text-sm font-semibold")}
          >
            <span lang={dir === "rtl" ? "en" : "ur"} className={dir === "rtl" ? "keep-latin" : "font-urdu"}>
              {t.lang.switchTo}
            </span>
          </button>
          <button type="button" onClick={() => openCart(true)} aria-label={t.cart.open} className={iconBtn}>
            <ShoppingBag className="size-[1.1rem]" aria-hidden="true" />
            {count > 0 ? (
              <span className="keep-latin absolute -end-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[0.7rem] font-bold text-charcoal">
                {count}
              </span>
            ) : null}
          </button>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button type="button" aria-label={t.nav.menu} className={cn(iconBtn, "md:hidden")}>
                <Menu className="size-[1.1rem]" aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent
              side={dir === "rtl" ? "left" : "right"}
              className="w-[85vw] max-w-xs border-forest-deep bg-forest text-cream"
            >
              <SheetHeader>
                <SheetTitle className="text-start font-display text-cream">{t.nav.menu}</SheetTitle>
              </SheetHeader>
              <nav className="mt-8 flex flex-col" aria-label="Mobile">
                {LINKS.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-cream/15 py-4 font-display text-2xl transition-colors hover:text-gold"
                  >
                    {t.nav[l.key]}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
