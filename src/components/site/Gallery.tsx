import { useState } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export type GalleryItem = { src: string; alt: string; span?: string };

export function Gallery({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState<GalleryItem | null>(null);

  return (
    <>
      <div className="grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[220px] lg:grid-cols-4 lg:gap-4">
        {items.map((item, i) => (
          <motion.button
            key={item.src + i}
            type="button"
            onClick={() => setActive(item)}
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}
            className={`group relative overflow-hidden rounded-2xl border border-border/70 bg-card ${item.span ?? ""}`}
          >
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/10 to-transparent opacity-70 transition-opacity group-hover:opacity-95" />
            <span className="absolute bottom-3 left-4 text-left text-sm font-medium text-foreground opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              {item.alt}
            </span>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-[60] grid place-items-center bg-background/95 p-4 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            role="dialog"
            aria-modal="true"
            aria-label={active.alt}
          >
            <button
              type="button"
              className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-border text-foreground"
              aria-label="Close gallery"
              onClick={() => setActive(null)}
            >
              <X className="h-5 w-5" />
            </button>
            <motion.img
              key={active.src}
              src={active.src}
              alt={active.alt}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="max-h-[85vh] w-auto max-w-full rounded-3xl object-contain shadow-[var(--shadow-soft)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}