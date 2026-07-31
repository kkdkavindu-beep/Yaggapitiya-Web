import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Leaf, HeartHandshake, Sofa, Sparkles, Wallet, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Gallery } from "@/components/site/Gallery";
import { Reveal, Stagger, motion, fadeUp, scaleIn } from "@/components/site/motion";
import { menuQuery, formatPrice } from "@/lib/queries";
import { resolveImage } from "@/lib/images";
import hero from "@/assets/hero.jpg";
import interior from "@/assets/interior.jpg";
import outdoor from "@/assets/outdoor.jpg";
import customers from "@/assets/customers.jpg";
import coffee from "@/assets/coffee.jpg";
import dessert from "@/assets/dessert.jpg";
import burger from "@/assets/burger.jpg";
import platter from "@/assets/platter.jpg";
import logo from "@/assets/yj-logo.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Yaggapitiya Junction by Galax — Café & Restaurant" },
      {
        name: "description",
        content:
          "Where great food meets great moments. Slow-roasted grills, serious coffee and a room built for long evenings.",
      },
      { property: "og:title", content: "Yaggapitiya Junction by Galax — Café & Restaurant" },
      {
        property: "og:description",
        content: "Where great food meets great moments. Grills, coffee and long evenings.",
      },
    ],
  }),
  component: Index,
});

const reasons = [
  { Icon: Leaf, title: "Fresh Ingredients", text: "Sourced daily, prepped in-house, never shortcut." },
  { Icon: Flame, title: "Authentic Taste", text: "Island flavours cooked the way they should be." },
  { Icon: Sofa, title: "Comfortable Atmosphere", text: "Warm light, deep seats, no rush to leave." },
  { Icon: HeartHandshake, title: "Friendly Service", text: "A team that remembers your usual order." },
  { Icon: Wallet, title: "Affordable Prices", text: "Generous plates that respect your budget." },
  { Icon: Sparkles, title: "Made To Order", text: "Every dish fired when you ask for it." },
];

const galleryItems = [
  { src: interior, alt: "Our coffee bar", span: "lg:col-span-2 lg:row-span-2" },
  { src: coffee, alt: "Slow extracted coffee" },
  { src: burger, alt: "Signature grills" },
  { src: outdoor, alt: "Outdoor seating" },
  { src: dessert, alt: "House desserts" },
  { src: customers, alt: "Nights at the Junction", span: "lg:col-span-2" },
  { src: platter, alt: "Shared platters" },
];

function Index() {
  const { data: menu = [], isLoading: menuLoading } = useQuery(menuQuery);
  const signature = menu.filter((m) => m.featured).slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden">
        <motion.img
          src={hero}
          alt="Yaggapitiya Junction dining room at night"
          width={1920}
          height={1200}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.12, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-background/40" />
        <div className="relative mx-auto w-full max-w-7xl px-5 py-28 lg:px-8">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="font-display text-xs font-semibold uppercase tracking-[0.42em] text-primary"
          >
            Café · Kitchen · Coffee Bar
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-4xl"
          >
            <span className="sr-only">Yaggapitiya Junction</span>
            <img
              src={logo}
              alt="Yaggapitiya Junction"
              className="w-[clamp(20rem,64vw,48rem)] aspect-[5/3] object-cover mix-blend-screen -ml-[2vw]"
            />
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.48, duration: 0.8 }}
            className="mt-6 max-w-xl text-lg text-muted-foreground sm:text-xl"
          >
            by Galax — where great food meets great moments.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.62, duration: 0.8 }}
            className="mt-10 flex flex-wrap gap-3"
          >
            <Button asChild size="lg" className="rounded-full px-8 shadow-[var(--shadow-glow)]">
              <Link to="/menu">Explore Menu</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-border bg-transparent px-8 hover:bg-secondary"
            >
              <Link to="/contact">Visit Us</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Featured photos */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <Reveal>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.32em] text-primary">
            The Room
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            Moments from the Junction
          </h2>
        </Reveal>
        <div className="mt-10">
          <Gallery items={galleryItems} />
        </div>
      </section>

      {/* Signature dishes */}
      <section className="bg-surface py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.32em] text-primary">
              Signature
            </p>
            <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">Dishes we're known for</h2>
          </Reveal>
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {menuLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-80 rounded-3xl" />
                ))
              : signature.length > 0
                ? signature.map((item) => (
                    <motion.article
                      key={item.id}
                      variants={scaleIn}
                      whileHover={{ y: -8 }}
                      className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]"
                    >
                      <div className="aspect-[4/3] overflow-hidden">
                        <img
                          src={resolveImage(item.image)}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 hover:scale-110"
                        />
                      </div>
                      <div className="p-5">
                        <h3 className="font-display text-lg font-semibold">{item.name}</h3>
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                        <p className="mt-4 font-display text-lg font-bold text-primary">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                    </motion.article>
                  ))
                : Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-80 rounded-3xl" />
                  ))}
          </Stagger>
        </div>
      </section>

      {/* Why choose us */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <Reveal>
          <h2 className="max-w-xl font-display text-4xl font-bold sm:text-5xl">Why people keep coming back</h2>
        </Reveal>
        <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map(({ Icon, title, text }) => (
            <motion.div
              key={title}
              variants={fadeUp}
              whileHover={{ y: -6 }}
              className="rounded-3xl border border-border/70 bg-card/60 p-7 backdrop-blur-sm transition-colors hover:border-primary/50"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </motion.div>
          ))}
        </Stagger>
      </section>

      {/* Customer experience */}
      <section className="border-y border-border/60 bg-surface py-28">
        <Reveal className="mx-auto max-w-4xl px-5 text-center lg:px-8">
          <p className="font-display text-[clamp(1.6rem,4.5vw,3rem)] font-semibold leading-tight">
            Every meal tells a story.
            <span className="block text-primary">Every visit creates memories.</span>
          </p>
          <p className="mx-auto mt-7 max-w-2xl text-lg text-muted-foreground">
            At Yaggapitiya Junction, we serve more than food — we serve experiences.
          </p>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <Reveal className="relative overflow-hidden rounded-[2rem] border border-border/70">
          <img
            src={outdoor}
            alt="The terrace at dusk"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />
          <div className="relative px-7 py-20 sm:px-14">
            <h2 className="max-w-2xl font-display text-[clamp(2.2rem,6vw,4.5rem)] font-black uppercase leading-[0.95]">
              Visit Today
            </h2>
            <p className="mt-5 max-w-md text-muted-foreground">
              The grill is on from seven. Bring who you like.
            </p>
            <Button asChild size="lg" className="mt-9 rounded-full px-8 shadow-[var(--shadow-glow)]">
              <Link to="/menu">View Menu</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
