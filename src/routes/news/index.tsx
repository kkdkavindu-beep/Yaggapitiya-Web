import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart, MessageCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal, motion, fadeUp } from "@/components/site/motion";
import { postsQuery, postStatsQuery } from "@/lib/queries";
import { resolveImage } from "@/lib/images";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/news/")({
  head: () => ({
    meta: [
      { title: "News Feed — Yaggapitiya Junction by Galax" },
      {
        name: "description",
        content:
          "Stories, new dishes, events and everyday moments from Yaggapitiya Junction by Galax.",
      },
      { property: "og:title", content: "News Feed — Yaggapitiya Junction by Galax" },
      { property: "og:description", content: "Stories, new dishes and events from the Junction." },
    ],
  }),
  component: News,
});

function News() {
  const { isAdmin } = useAuth();
  const { data: posts, isLoading } = useQuery(postsQuery());
  const { data: stats } = useQuery(postStatsQuery);

  return (
    <div className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
      <Reveal className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.36em] text-primary">
            News Feed
          </p>
          <h1 className="mt-4 font-display text-[clamp(2rem,5.5vw,4rem)] font-black uppercase leading-[0.95]">
            From the Junction
          </h1>
        </div>
        {isAdmin && (
          <Button asChild className="shrink-0 rounded-full">
            <Link to="/dashboard/posts">
              <Plus className="mr-1.5 h-4 w-4" /> New Post
            </Link>
          </Button>
        )}
      </Reveal>

      {isLoading ? (
        <div className="mt-12 grid gap-7 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-3xl" />
          ))}
        </div>
      ) : !posts?.length ? (
        <p className="mt-16 text-muted-foreground">No stories published yet — check back soon.</p>
      ) : (
        <div className="mt-12 grid gap-7 sm:grid-cols-2">
          {posts.map((post) => (
            <motion.article
              key={post.id}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -8 }}
              className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)] transition-colors hover:border-primary/50"
            >
              <Link to="/news/$postId" params={{ postId: post.id }} className="block">
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={resolveImage(post.image1)}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="p-7">
                  <div className="flex flex-wrap gap-2">
                    {post.tags?.slice(0, 3).map((t) => (
                      <Badge key={t} variant="secondary" className="rounded-full">
                        {t}
                      </Badge>
                    ))}
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold leading-snug">{post.title}</h2>
                  {post.subtitle && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.subtitle}</p>
                  )}
                  <div className="mt-6 flex items-center gap-5 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Heart className="h-4 w-4" /> {stats?.likeCounts[post.id] ?? 0}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MessageCircle className="h-4 w-4" /> {stats?.commentCounts[post.id] ?? 0}
                    </span>
                    <span className="ml-auto">
                      {new Date(post.created_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}