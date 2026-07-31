import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Heart, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Reveal } from "@/components/site/motion";
import { commentsQuery, postQuery, postStatsQuery } from "@/lib/queries";
import { resolveImage } from "@/lib/images";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/news/$postId")({
  head: () => ({
    meta: [
      { title: "Story — Yaggapitiya Junction by Galax" },
      {
        name: "description",
        content: "Read the latest story from Yaggapitiya Junction by Galax.",
      },
      { property: "og:title", content: "Story — Yaggapitiya Junction by Galax" },
      { property: "og:description", content: "Read the latest story from the Junction." },
    ],
  }),
  component: PostPage,
  errorComponent: () => (
    <div className="mx-auto max-w-3xl px-5 py-28 text-center">
      <h1 className="font-display text-2xl font-semibold">This story didn't load</h1>
      <Button asChild className="mt-6 rounded-full">
        <Link to="/news">Back to news</Link>
      </Button>
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-5 py-28 text-center">
      <h1 className="font-display text-2xl font-semibold">Story not found</h1>
      <Button asChild className="mt-6 rounded-full">
        <Link to="/news">Back to news</Link>
      </Button>
    </div>
  ),
});

function PostPage() {
  const { postId } = Route.useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [draft, setDraft] = useState("");

  const { data: post, isLoading } = useQuery(postQuery(postId));
  const { data: stats } = useQuery(postStatsQuery);
  const { data: comments } = useQuery(commentsQuery(postId));

  const liked = Boolean(user && stats?.likedBy[postId]?.includes(user.id));
  const likeCount = stats?.likeCounts[postId] ?? 0;

  const toggleLike = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("auth");
      if (liked) {
        const { error } = await supabase
          .from("likes")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("likes").insert({ post_id: postId, user_id: user.id });
        if (error) throw error;
      }
    },
    onMutate: async () => {
      // Optimistic update
      await qc.cancelQueries({ queryKey: ["post_stats"] });
      const prev = qc.getQueryData<typeof stats>(["post_stats"]);
      qc.setQueryData(["post_stats"], (old: typeof stats) => {
        if (!old || !user) return old;
        const likedBy = { ...old.likedBy };
        const likeCounts = { ...old.likeCounts };
        const arr = likedBy[postId] ? [...likedBy[postId]] : [];
        if (liked) {
          likedBy[postId] = arr.filter((id) => id !== user.id);
          likeCounts[postId] = Math.max(0, (likeCounts[postId] ?? 1) - 1);
        } else {
          likedBy[postId] = [...arr, user.id];
          likeCounts[postId] = (likeCounts[postId] ?? 0) + 1;
        }
        return { ...old, likedBy, likeCounts };
      });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["post_stats"], ctx.prev);
      toast.error("Could not update like.");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post_stats"] }),
  });

  const addComment = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("auth");
      const text = draft.trim().slice(0, 1000);
      if (!text) throw new Error("empty");
      const { error } = await supabase
        .from("comments")
        .insert({ post_id: postId, user_id: user.id, comment: text });
      if (error) throw error;
    },
    onSuccess: () => {
      setDraft("");
      qc.invalidateQueries({ queryKey: ["comments", postId] });
      qc.invalidateQueries({ queryKey: ["post_stats"] });
    },
    onError: (e: Error) =>
      toast.error(
        e.message === "auth"
          ? "Sign in to join the conversation."
          : e.message === "empty"
            ? "Write something first."
            : "Could not post your comment.",
      ),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <Skeleton className="h-80 w-full rounded-3xl" />
        <Skeleton className="mt-8 h-10 w-2/3" />
        <Skeleton className="mt-4 h-40 w-full" />
      </div>
    );
  }
  if (!post) throw notFound();

  const images = [post.image1, post.image2, post.image3].filter(Boolean) as string[];

  return (
    <article className="mx-auto max-w-3xl px-5 py-16 lg:px-8">
      <Link
        to="/news"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> All stories
      </Link>

      <Reveal className="mt-8">
        <div className="flex flex-wrap gap-2">
          {post.tags?.map((t) => (
            <Badge key={t} variant="secondary" className="rounded-full">
              {t}
            </Badge>
          ))}
        </div>
        <h1 className="mt-5 font-display text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.02]">
          {post.title}
        </h1>
        {post.subtitle && <p className="mt-4 text-lg text-muted-foreground">{post.subtitle}</p>}
        <p className="mt-5 text-sm text-muted-foreground">
          {post.author_name} ·{" "}
          {new Date(post.created_at).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </Reveal>

      {images[0] && (
        <img
          src={resolveImage(images[0])}
          alt={post.title}
          className="mt-10 aspect-[16/9] w-full rounded-3xl border border-border/70 object-cover"
        />
      )}

      <div className="mt-10 space-y-5 text-lg leading-relaxed text-muted-foreground">
        {post.content.split(/\n{2,}/).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {images.length > 1 && (
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {images.slice(1).map((src) => (
            <img
              key={src}
              src={resolveImage(src)}
              alt={post.title}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-2xl border border-border/70 object-cover"
            />
          ))}
        </div>
      )}

      <div className="mt-12 flex items-center gap-4 border-y border-border/60 py-5">
        <Button
          variant="ghost"
          onClick={() => toggleLike.mutate()}
          className="rounded-full gap-2"
          aria-pressed={liked}
        >
          <Heart className={`h-5 w-5 ${liked ? "fill-primary text-primary" : ""}`} />
          {likeCount} {likeCount === 1 ? "like" : "likes"}
        </Button>
        {!user && (
          <Link to="/auth" className="text-sm text-muted-foreground hover:text-primary">
            Sign in to like & comment
          </Link>
        )}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">
          Comments ({comments?.length ?? 0})
        </h2>

        {user ? (
          <div className="mt-5">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Share your thoughts…"
              className="rounded-2xl bg-secondary/50"
            />
            <div className="mt-1 flex items-center justify-between">
              <Button
                onClick={() => addComment.mutate()}
                disabled={addComment.isPending}
                className="mt-2 rounded-full"
              >
                <Send className="mr-1.5 h-4 w-4" /> Post comment
              </Button>
              <span className={`text-xs tabular-nums ${
                draft.length >= 900 ? "text-destructive" : "text-muted-foreground/60"
              }`}>
                {draft.length} / 1000
              </span>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            <Link to="/auth" className="text-primary hover:underline">
              Sign in
            </Link>{" "}
            to join the conversation.
          </p>
        )}

        <ul className="mt-8 space-y-5">
          {comments?.map((c) => (
            <li key={c.id} className="flex gap-4 rounded-2xl border border-border/70 bg-card p-5">
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarFallback className="bg-primary/15 text-primary">
                  {c.author.name?.[0]?.toUpperCase() ?? "G"}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{c.author.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.comment}</p>
                <p className="mt-2 text-xs text-muted-foreground/70">
                  {new Date(c.created_at).toLocaleDateString("en-GB")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}