import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHero } from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password | The Dairy Co." },
      { name: "description", content: "Choose a new password for the owner account." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Reset password | The Dairy Co." },
      { property: "og:description", content: "Choose a new password for the owner account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    // The recovery link signs the visitor in; no current password is needed here.
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(t.auth.resetFailed);
      return;
    }
    toast.success(t.auth.resetDone);
    void navigate({ to: "/admin" });
  };

  return (
    <>
      <PageHero eyebrow={t.brand} title={t.auth.resetTitle} />
      <section className="mx-auto max-w-md px-5 py-16">
        <form onSubmit={onSubmit} className="rounded-xl border border-border bg-card p-6 shadow-soft md:p-8">
          <Label htmlFor="r-password">{t.auth.newPassword}</Label>
          <Input
            id="r-password"
            type="password"
            dir="ltr"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="keep-latin mt-1.5 h-11"
          />
          <Button type="submit" variant="forest" size="xl" className="mt-6 w-full" disabled={busy}>
            {busy ? t.auth.working : t.auth.save}
          </Button>
        </form>
      </section>
    </>
  );
}
