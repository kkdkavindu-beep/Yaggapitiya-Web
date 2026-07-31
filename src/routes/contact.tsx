import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Reveal } from "@/components/site/motion";
import { CONTACT, SOCIALS } from "@/components/site/Footer";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Visit & Contact — Yaggapitiya Junction by Galax" },
      {
        name: "description",
        content:
          "Find us, call us or send a message. Opening hours, address and directions to Yaggapitiya Junction by Galax.",
      },
      { property: "og:title", content: "Visit & Contact — Yaggapitiya Junction by Galax" },
      { property: "og:description", content: "Opening hours, address and how to reach us." },
    ],
  }),
  component: Contact,
});

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  subject: z.string().trim().min(1, "Subject is required").max(150),
  message: z.string().trim().min(1, "Message is required").max(1500),
});

function Contact() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = schema.safeParse(Object.fromEntries(form) as Record<string, string>);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setSending(true);
    const { error } = await supabase.from("feedback").insert({
      ...parsed.data,
      phone: parsed.data.phone || null,
    });
    setSending(false);
    if (error) {
      toast.error("Could not send your message. Please try again.");
      return;
    }
    setSent(true);
    e.currentTarget.reset();
    toast.success("Thank you — your message is with us.");
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <Reveal>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.36em] text-primary">
          Contact
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,6vw,4.5rem)] font-black uppercase leading-[0.95]">
          Come find us
        </h1>
      </Reveal>

      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <Reveal className="space-y-6">
          <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-xl font-semibold">Contact Information</h2>
            <ul className="mt-6 space-y-5 text-sm">
              <li className="flex gap-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="hover:text-primary">
                  {CONTACT.phone}
                </a>
              </li>
              <li className="flex gap-4">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <a href={`mailto:${CONTACT.email}`} className="hover:text-primary">
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex gap-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-muted-foreground">{CONTACT.address}</span>
              </li>
              <li className="flex gap-4">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div className="space-y-1 text-muted-foreground">
                  {CONTACT.hours.map((h) => (
                    <p key={h.day}>
                      <span className="text-foreground/90">{h.day}:</span> {h.time}
                    </p>
                  ))}
                </div>
              </li>
            </ul>
            <div className="mt-7 flex gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full border border-border text-muted-foreground transition-all hover:border-primary hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-border/70 bg-card">
            <iframe
              title="Map to Yaggapitiya Junction"
              src="https://www.openstreetmap.org/export/embed.html?bbox=80.55%2C7.24%2C80.72%2C7.34&layer=mapnik"
              className="h-[300px] w-full grayscale"
              loading="lazy"
            />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form
            onSubmit={onSubmit}
            className="rounded-3xl border border-border/70 bg-card p-8 shadow-[var(--shadow-soft)]"
          >
            <h2 className="font-display text-xl font-semibold">Send us a message</h2>
            <div className="mt-6 grid gap-5">
              {[
                { id: "name", label: "Name", type: "text" },
                { id: "email", label: "Email", type: "email" },
                { id: "phone", label: "Phone (optional)", type: "tel" },
                { id: "subject", label: "Subject", type: "text" },
              ].map((f) => (
                <div key={f.id} className="grid gap-2">
                  <Label htmlFor={f.id}>{f.label}</Label>
                  <Input id={f.id} name={f.id} type={f.type} className="rounded-xl bg-secondary/50" />
                  {errors[f.id] && <p className="text-xs text-destructive">{errors[f.id]}</p>}
                </div>
              ))}
              <div className="grid gap-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" name="message" rows={5} className="rounded-xl bg-secondary/50" />
                {errors.message && <p className="text-xs text-destructive">{errors.message}</p>}
              </div>
              <Button type="submit" disabled={sending} className="rounded-full">
                {sending ? "Sending…" : "Submit"}
              </Button>
              {sent && (
                <p className="text-sm text-primary">
                  Thank you — we've received your message and will be in touch soon.
                </p>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </div>
  );
}