import { createFileRoute } from "@tanstack/react-router";
import { Reveal, Stagger, motion, fadeUp, slideRight, slideLeft } from "@/components/site/motion";
import { Gallery } from "@/components/site/Gallery";
import interior from "@/assets/interior.jpg";
import outdoor from "@/assets/outdoor.jpg";
import customers from "@/assets/customers.jpg";
import coffee from "@/assets/coffee.jpg";
import dessert from "@/assets/dessert.jpg";
import kottu from "@/assets/kottu.jpg";
import breakfast from "@/assets/breakfast.jpg";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story — Yaggapitiya Junction by Galax" },
      {
        name: "description",
        content:
          "Yaggapitiya Junction is proudly operated by Galax Group — a café and restaurant built on hospitality, quality ingredients and community.",
      },
      { property: "og:title", content: "Our Story — Yaggapitiya Junction by Galax" },
      {
        property: "og:description",
        content: "Hospitality, quality ingredients and community, from the Galax Group.",
      },
    ],
  }),
  component: About,
});

const timeline = [
  { year: "2019", title: "An idea at the junction", text: "A small roadside kitchen and a very good pot of tea." },
  { year: "2021", title: "The coffee programme", text: "We started roasting in short batches and never looked back." },
  { year: "2023", title: "Galax Group joins", text: "New kitchen, new room, same people behind the counter." },
  { year: "2026", title: "A full house", text: "Breakfasts, long lunches and weekend nights on the terrace." },
];

const values = [
  { title: "Quality", text: "No compromise between the market and the plate." },
  { title: "Freshness", text: "Prepped daily, cooked to order, served hot." },
  { title: "Integrity", text: "Honest pricing and honest portions." },
  { title: "Customer Happiness", text: "You should leave better than you arrived." },
  { title: "Innovation", text: "A menu that keeps learning." },
];

function About() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <img
          src={hero}
          alt="Inside Yaggapitiya Junction"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/85 to-background" />
        <div className="relative mx-auto max-w-7xl px-5 py-28 lg:px-8">
          <Reveal>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.36em] text-primary">
              About Us
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.4rem,7vw,5rem)] font-black uppercase leading-[0.95]">
              A junction built on hospitality
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Yaggapitiya Junction is proudly operated by Galax Group. What began as a roadside
              kitchen has grown into a café and restaurant where families gather, friends stay late
              and strangers become regulars. We cook with care, we buy well, and we treat the room
              like our own home.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-2">
          <Reveal variants={slideRight}>
            <img
              src={interior}
              alt="The coffee counter"
              loading="lazy"
              className="h-full w-full rounded-3xl border border-border/70 object-cover shadow-[var(--shadow-soft)]"
            />
          </Reveal>
          <Reveal variants={slideLeft}>
            <h2 className="font-display text-4xl font-bold sm:text-5xl">Our Story</h2>
            <ol className="mt-10 space-y-8 border-l border-border pl-7">
              {timeline.map((t) => (
                <li key={t.year} className="relative">
                  <span className="absolute -left-[35px] top-1.5 h-3 w-3 rounded-full bg-primary shadow-[var(--shadow-glow)]" />
                  <p className="font-display text-sm font-semibold tracking-[0.2em] text-primary">
                    {t.year}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold">{t.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t.text}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 md:grid-cols-2 lg:px-8">
          <Reveal className="rounded-3xl border border-border/70 bg-card p-9 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-2xl font-bold text-primary">Mission</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              To serve honest, generous food in a room that makes people want to stay — and to make
              every visit feel personal, whether it's a morning coffee or a table of twelve.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="rounded-3xl border border-border/70 bg-card p-9 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-2xl font-bold text-primary">Vision</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              To become the most loved meeting place in the region — a junction where great food,
              great coffee and great company are always in season.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <Reveal>
          <h2 className="font-display text-4xl font-bold sm:text-5xl">Values</h2>
        </Reveal>
        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {values.map((v) => (
            <motion.div
              key={v.title}
              variants={fadeUp}
              whileHover={{ y: -6 }}
              className="rounded-3xl border border-border/70 bg-card/60 p-6 transition-colors hover:border-primary/50"
            >
              <h3 className="font-display text-lg font-semibold text-primary">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.text}</p>
            </motion.div>
          ))}
        </Stagger>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
        <Reveal>
          <h2 className="font-display text-4xl font-bold sm:text-5xl">Gallery</h2>
        </Reveal>
        <div className="mt-10">
          <Gallery
            items={[
              { src: customers, alt: "Full house on a Friday", span: "lg:col-span-2 lg:row-span-2" },
              { src: coffee, alt: "Morning coffee" },
              { src: kottu, alt: "From the hot plate" },
              { src: breakfast, alt: "Breakfast plate" },
              { src: dessert, alt: "Something sweet" },
              { src: outdoor, alt: "The terrace", span: "lg:col-span-2" },
              { src: interior, alt: "Behind the bar" },
            ]}
          />
        </div>
      </section>
    </div>
  );
}