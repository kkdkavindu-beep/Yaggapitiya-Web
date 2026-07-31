import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Reveal, motion, scaleIn } from "@/components/site/motion";
import { menuQuery, formatPrice, type MenuItem } from "@/lib/queries";
import { resolveImage } from "@/lib/images";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menu — Yaggapitiya Junction by Galax" },
      {
        name: "description",
        content:
          "Browse the full Yaggapitiya Junction menu: burgers, kottu, rice & curry, coffee, desserts and more.",
      },
      { property: "og:title", content: "Menu — Yaggapitiya Junction by Galax" },
      {
        property: "og:description",
        content: "Burgers, kottu, rice & curry, coffee, desserts and more.",
      },
    ],
  }),
  component: Menu,
});

function Menu() {
  const { data: items, isLoading } = useQuery(menuQuery);
  const [category, setCategory] = useState("All");
  const [term, setTerm] = useState("");
  const [active, setActive] = useState<MenuItem | null>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set((items ?? []).map((i) => i.category)))],
    [items],
  );

  const filtered = (items ?? []).filter((i) => {
    const matchesCat = category === "All" || i.category === category;
    const q = term.trim().toLowerCase();
    const matchesTerm =
      !q || i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
    return matchesCat && matchesTerm;
  });

  return (
    <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <Reveal>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.36em] text-primary">
          The Menu
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.2rem,6vw,4.5rem)] font-black uppercase leading-[0.95]">
          Everything we cook
        </h1>
      </Reveal>

      <div className="sticky top-[68px] z-30 -mx-5 mt-10 border-b border-border/60 bg-background/85 px-5 py-4 backdrop-blur-xl lg:-mx-8 lg:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:flex sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full border px-4 py-1.5 text-sm transition-all ${
                  category === c
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-primary/60 hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative shrink-0 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search dishes"
              aria-label="Search dishes"
              className="rounded-full bg-secondary/50 pl-9"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-3xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">No dishes match that search.</p>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setActive(item)}
              variants={scaleIn}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -8 }}
              className="group overflow-hidden rounded-3xl border border-border/70 bg-card text-left shadow-[var(--shadow-soft)] transition-colors hover:border-primary/50"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={resolveImage(item.image)}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                {!item.available && (
                  <span className="absolute inset-0 grid place-items-center bg-background/75 font-display text-sm uppercase tracking-[0.2em] text-muted-foreground">
                    Sold out
                  </span>
                )}
                <Badge className="absolute left-4 top-4 rounded-full bg-background/80 text-foreground backdrop-blur">
                  {item.category}
                </Badge>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-display text-lg font-semibold">{item.name}</h2>
                  <span className="shrink-0 font-display text-lg font-bold text-primary">
                    {formatPrice(item.price)}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-lg overflow-hidden rounded-3xl border-border bg-card p-0">
          {active && (
            <>
              <img
                src={resolveImage(active.image)}
                alt={active.name}
                className="h-56 w-full object-cover"
              />
              <div className="p-7">
                <DialogHeader>
                  <DialogTitle className="font-display text-2xl">{active.name}</DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    {active.description}
                  </DialogDescription>
                </DialogHeader>
                {active.ingredients && (
                  <p className="mt-5 text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">Ingredients: </span>
                    {active.ingredients}
                  </p>
                )}
                <p className="mt-6 font-display text-2xl font-bold text-primary">
                  {formatPrice(active.price)}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}