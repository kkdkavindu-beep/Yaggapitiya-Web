import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Reveal } from "@/components/site/motion";
import { useAuth } from "@/lib/auth";
import interior from "@/assets/interior.jpg";
import logo from "@/assets/yj-logo.jpg";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In — Yaggapitiya Junction by Galax" },
      {
        name: "description",
        content: "Sign in or create an account to like stories, comment and manage your profile.",
      },
      { property: "og:title", content: "Sign In — Yaggapitiya Junction by Galax" },
      { property: "og:description", content: "Sign in to like stories and join the conversation." },
    ],
  }),
  component: AuthPage,
});

const emailSchema = z.string().trim().email("Enter a valid email").max(255);
const passwordSchema = z.string().min(6, "Password must be at least 6 characters").max(72);

function AuthPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/", replace: true });
  }, [user, loading, navigate]);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = emailSchema.safeParse(f.get("email"));
    const password = passwordSchema.safeParse(f.get("password"));
    if (!email.success || !password.success) {
      toast.error(
        !email.success
          ? email.error.issues[0].message
          : (password as { error: z.ZodError }).error.issues[0].message,
      );
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.data,
      password: password.data,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back.");
    navigate({ to: "/", replace: true });
  }

  async function signUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim().slice(0, 100);
    const email = emailSchema.safeParse(f.get("email"));
    const password = passwordSchema.safeParse(f.get("password"));
    if (!name) return toast.error("Please tell us your name");
    if (!email.success || !password.success) {
      toast.error(
        !email.success
          ? email.error.issues[0].message
          : (password as { error: z.ZodError }).error.issues[0].message,
      );
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: email.data,
      password: password.data,
      options: { emailRedirectTo: window.location.origin, data: { name } },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Account created — you're signed in.");
    navigate({ to: "/", replace: true });
  }

  return (
    <div className="relative min-h-[80vh] overflow-hidden">
      <img src={interior} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 to-background" />
      <div className="relative mx-auto flex max-w-md flex-col justify-center px-5 py-20">
        <Reveal className="mb-8 text-center">
          <img
            src={logo}
            alt="Yaggapitiya Junction"
            className="mx-auto h-14 w-auto rounded-xl object-cover"
          />
          <p className="mt-5 font-display text-xs font-semibold uppercase tracking-[0.42em] text-primary">
            Café · Kitchen · Coffee Bar
          </p>
        </Reveal>
        <Reveal className="rounded-3xl border border-border/70 bg-card/90 p-8 shadow-[var(--shadow-soft)] backdrop-blur-xl">
          <h1 className="font-display text-3xl font-bold">Welcome</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to like stories, comment and keep your profile.
          </p>
          <Tabs defaultValue="signin" className="mt-7">
            <TabsList className="grid w-full grid-cols-2 rounded-full bg-secondary/60">
              <TabsTrigger value="signin" className="rounded-full">
                Sign in
              </TabsTrigger>
              <TabsTrigger value="signup" className="rounded-full">
                Create account
              </TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={signIn} className="mt-6 grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="si-email">Email</Label>
                  <Input id="si-email" name="email" type="email" className="rounded-xl bg-secondary/50" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="si-password">Password</Label>
                  <Input
                    id="si-password"
                    name="password"
                    type="password"
                    className="rounded-xl bg-secondary/50"
                  />
                </div>
                <Button type="submit" disabled={busy} className="mt-2 rounded-full">
                  {busy ? "Signing in…" : "Sign in"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={signUp} className="mt-6 grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="su-name">Name</Label>
                  <Input id="su-name" name="name" className="rounded-xl bg-secondary/50" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="su-email">Email</Label>
                  <Input id="su-email" name="email" type="email" className="rounded-xl bg-secondary/50" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="su-password">Password</Label>
                  <Input
                    id="su-password"
                    name="password"
                    type="password"
                    className="rounded-xl bg-secondary/50"
                  />
                </div>
                <Button type="submit" disabled={busy} className="mt-2 rounded-full">
                  {busy ? "Creating…" : "Create account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </Reveal>
      </div>
    </div>
  );
}