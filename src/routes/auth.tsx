import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHero } from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Owner sign-in | The Dairy Co." },
      { name: "description", content: "Sign in to manage The Dairy Co. orders and products." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Owner sign-in | The Dairy Co." },
      { property: "og:description", content: "Sign in to manage The Dairy Co. orders and products." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setBusy(false);
      if (error) {
        toast.error(t.auth.failed);
        return;
      }
      void navigate({ to: "/admin" });
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      setBusy(false);
      if (error) {
        toast.error(error.message);
        return;
      }
      if (data.session) void navigate({ to: "/admin" });
      else setNotice(t.auth.checkEmail);
    }
  };

  const onForgot = async () => {
    if (!email.trim()) {
      toast.error(t.auth.enterEmail);
      return;
    }
    await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setNotice(t.auth.resetSent);
  };

  return (
    <>
      <PageHero eyebrow={t.brand} title={t.auth.title} sub={t.auth.sub} />
      <section className="mx-auto max-w-md px-5 py-16">
        <form onSubmit={onSubmit} className="rounded-xl border border-border bg-card p-6 shadow-soft md:p-8">
          <div className="space-y-5">
            <div>
              <Label htmlFor="a-email">{t.auth.email}</Label>
              <Input
                id="a-email"
                type="email"
                dir="ltr"
                required
                autoComplete="email"
                maxLength={255}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="keep-latin mt-1.5 h-11"
              />
            </div>
            <div>
              <Label htmlFor="a-password">{t.auth.password}</Label>
              <Input
                id="a-password"
                type="password"
                dir="ltr"
                required
                minLength={8}
                maxLength={72}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="keep-latin mt-1.5 h-11"
              />
            </div>
          </div>
          {notice ? (
            <p role="status" className="mt-5 rounded-md bg-secondary p-3 text-sm text-forest">
              {notice}
            </p>
          ) : null}
          <Button type="submit" variant="forest" size="xl" className="mt-6 w-full" disabled={busy}>
            {busy ? t.auth.working : mode === "signin" ? t.auth.signIn : t.auth.signUp}
          </Button>
          <div className="mt-5 flex flex-col items-start gap-2 text-sm">
            <button
              type="button"
              className="text-forest underline underline-offset-4"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setNotice(null);
              }}
            >
              {mode === "signin" ? t.auth.toSignUp : t.auth.toSignIn}
            </button>
            {mode === "signin" ? (
              <button type="button" className="text-muted-foreground underline underline-offset-4" onClick={onForgot}>
                {t.auth.forgot}
              </button>
            ) : null}
          </div>
        </form>
      </section>
    </>
  );
}
