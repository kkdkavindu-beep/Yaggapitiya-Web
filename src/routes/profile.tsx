import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Reveal } from "@/components/site/motion";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Profile — Yaggapitiya Junction by Galax" },
      { name: "description", content: "Manage your name and avatar at Yaggapitiya Junction." },
      { property: "og:title", content: "Your Profile — Yaggapitiya Junction by Galax" },
      { property: "og:description", content: "Manage your account details." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", replace: true });
  }, [user, loading, navigate]);

  useEffect(() => {
    setName(profile?.name ?? "");
    setAvatar(profile?.avatar ?? "");
  }, [profile]);

  async function save() {
    if (!user) return;
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({ name: name.trim().slice(0, 100), avatar: avatar.trim() || null })
      .eq("id", user.id);
    setBusy(false);
    if (error) return toast.error("Could not save your profile.");
    await refreshProfile();
    toast.success("Profile updated.");
  }

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <Reveal className="rounded-3xl border border-border/70 bg-card p-8 shadow-[var(--shadow-soft)]">
        <div className="flex items-center gap-5">
          <Avatar className="h-16 w-16">
            {avatar && <AvatarImage src={avatar} alt={name} />}
            <AvatarFallback className="bg-primary/15 text-xl text-primary">
              {(name || "G")[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-bold">{name || "Your profile"}</h1>
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl bg-secondary/50"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="avatar">Avatar URL</Label>
            <Input
              id="avatar"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://…"
              className="rounded-xl bg-secondary/50"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={save} disabled={busy} className="rounded-full">
              {busy ? "Saving…" : "Save changes"}
            </Button>
            <Button variant="outline" onClick={signOut} className="rounded-full border-border">
              Sign out
            </Button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}