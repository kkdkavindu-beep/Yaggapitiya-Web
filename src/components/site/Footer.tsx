import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, MessageCircle, Music2 } from "lucide-react";
import logo from "@/assets/yj-logo.jpg";

export const CONTACT = {
  phone: "+94 77 123 4567",
  email: "hello@yaggapitiyajunction.lk",
  address: "Yaggapitiya Junction, Kandy Road, Sri Lanka",
  hours: [
    { day: "Monday – Thursday", time: "7:00 AM – 10:00 PM" },
    { day: "Friday – Saturday", time: "7:00 AM – 11:30 PM" },
    { day: "Sunday", time: "8:00 AM – 10:00 PM" },
  ],
};

export const SOCIALS = [
  { label: "Facebook", href: "https://facebook.com", Icon: Facebook },
  { label: "Instagram", href: "https://instagram.com", Icon: Instagram },
  { label: "TikTok", href: "https://tiktok.com", Icon: Music2 },
  { label: "WhatsApp", href: "https://wa.me/94771234567", Icon: MessageCircle },
];

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <img
            src={logo}
            alt="Yaggapitiya Junction by Galax"
            width={200}
            height={50}
            loading="lazy"
            className="h-11 w-auto rounded-md object-cover"
          />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
            A café and restaurant built for slow mornings, long evenings and food worth
            returning for.
          </p>
        </div>

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Quick Links
          </h2>
          <ul className="mt-5 space-y-2.5 text-sm text-muted-foreground">
            {[
              { to: "/", label: "Home" },
              { to: "/about", label: "About" },
              { to: "/news", label: "News Feed" },
              { to: "/menu", label: "Menu" },
              { to: "/contact", label: "Contact" },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Opening Hours
          </h2>
          <ul className="mt-5 space-y-2.5 text-sm text-muted-foreground">
            {CONTACT.hours.map((h) => (
              <li key={h.day}>
                <span className="block text-foreground/90">{h.day}</span>
                {h.time}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Contact
          </h2>
          <ul className="mt-5 space-y-2.5 text-sm text-muted-foreground">
            <li>{CONTACT.address}</li>
            <li>
              <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="hover:text-primary">
                {CONTACT.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className="hover:text-primary">
                {CONTACT.email}
              </a>
            </li>
          </ul>
          <div className="mt-5 flex gap-3">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full border border-border text-muted-foreground transition-all hover:border-primary hover:text-primary"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-border/60 px-5 py-6 text-center text-xs text-muted-foreground lg:px-8">
        © 2026 Yaggapitiya Junction by Galax. All Rights Reserved.
      </div>
    </footer>
  );
}