import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ImageField } from "@/components/site/ImageField";
import { postsQuery, type Post } from "@/lib/queries";
import { resolveImage } from "@/lib/images";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/dashboard/posts")({
  head: () => ({
    meta: [
      { title: "News Management — Yaggapitiya Junction Admin" },
      { name: "description", content: "Write, publish and remove news posts." },
      { property: "og:title", content: "News Management — Yaggapitiya Junction Admin" },
      { property: "og:description", content: "Write, publish and remove news posts." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PostsAdmin,
});

type Draft = Omit<Post, "id" | "created_at"> & { id?: string };

function emptyDraft(author: string): Draft {
  return {
    title: "",
    subtitle: "",
    content: "",
    image1: "",
    image2: "",
    image3: "",
    tags: [],
    author_name: author,
    published: true,
  };
}

function PostsAdmin() {
  const qc = useQueryClient();
  const { profile } = useAuth();
  const { data: posts = [] } = useQuery(postsQuery(true));
  const [draft, setDraft] = useState<Draft | null>(null);
  const [tagText, setTagText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);

  const save = useMutation({
    mutationFn: async (d: Draft) => {
      const payload = {
        title: d.title.trim().slice(0, 160),
        subtitle: d.subtitle?.trim().slice(0, 240) || null,
        content: d.content.trim().slice(0, 20000),
        image1: d.image1?.trim() || null,
        image2: d.image2?.trim() || null,
        image3: d.image3?.trim() || null,
        tags: tagText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 8),
        author_name: d.author_name?.trim().slice(0, 80) || "Yaggapitiya Junction",
        published: d.published,
      };
      if (!payload.title || !payload.content) throw new Error("Title and content are required");
      const { error } = d.id
        ? await supabase.from("posts").update(payload).eq("id", d.id)
        : await supabase.from("posts").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      setDraft(null);
      qc.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Post saved.");
    },
    onError: (e: Error) => toast.error(e.message || "Could not save post."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      setDeleteTarget(null);
      qc.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Post deleted.");
    },
    onError: () => toast.error("Could not delete post."),
  });

  function openNew() {
    setTagText("");
    setDraft(emptyDraft(profile?.name ?? "Yaggapitiya Junction"));
  }

  function openEdit(post: Post) {
    setTagText((post.tags ?? []).join(", "));
    setDraft({ ...post });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl font-semibold">Posts ({posts.length})</h2>
        <Button onClick={openNew} className="rounded-full">
          <Plus className="mr-1.5 h-4 w-4" /> New post
        </Button>
      </div>

      <ul className="mt-6 grid gap-4">
        {posts.map((post) => (
          <li key={post.id} className="flex gap-4 rounded-2xl border border-border/70 bg-card p-4">
            <img
              src={resolveImage(post.image1)}
              alt=""
              className="h-20 w-28 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{post.title}</p>
              <p className="truncate text-sm text-muted-foreground">{post.subtitle}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge variant={post.published ? "default" : "outline"} className="rounded-full">
                  {post.published ? "Published" : "Draft"}
                </Badge>
                {post.tags?.slice(0, 3).map((t) => (
                  <Badge key={t} variant="secondary" className="rounded-full">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <Button
                size="sm"
                variant="outline"
                className="rounded-full border-border"
                onClick={() => openEdit(post)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="rounded-full border-border text-destructive hover:bg-destructive/10"
                onClick={() => setDeleteTarget(post)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-3xl border-border bg-card">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {draft?.id ? "Edit post" : "New post"}
            </DialogTitle>
          </DialogHeader>
          {draft && (
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="p-title">Title</Label>
                <Input
                  id="p-title"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="rounded-xl bg-secondary/50"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="p-sub">Subtitle</Label>
                <Input
                  id="p-sub"
                  value={draft.subtitle ?? ""}
                  onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  className="rounded-xl bg-secondary/50"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="p-content">Content</Label>
                <Textarea
                  id="p-content"
                  rows={8}
                  value={draft.content}
                  onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                  className="rounded-xl bg-secondary/50"
                />
              </div>
              <ImageField
                label="Image 1"
                value={draft.image1 ?? ""}
                onChange={(image1) => setDraft({ ...draft, image1 })}
              />
              <ImageField
                label="Image 2"
                value={draft.image2 ?? ""}
                onChange={(image2) => setDraft({ ...draft, image2 })}
              />
              <ImageField
                label="Image 3"
                value={draft.image3 ?? ""}
                onChange={(image3) => setDraft({ ...draft, image3 })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="p-tags">Tags (comma separated)</Label>
                  <Input
                    id="p-tags"
                    value={tagText}
                    onChange={(e) => setTagText(e.target.value)}
                    className="rounded-xl bg-secondary/50"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="p-author">Author</Label>
                  <Input
                    id="p-author"
                    value={draft.author_name}
                    onChange={(e) => setDraft({ ...draft, author_name: e.target.value })}
                    className="rounded-xl bg-secondary/50"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="p-pub"
                  checked={draft.published}
                  onCheckedChange={(published) => setDraft({ ...draft, published })}
                />
                <Label htmlFor="p-pub">Published</Label>
              </div>
              <Button
                onClick={() => save.mutate(draft)}
                disabled={save.isPending}
                className="mt-2 rounded-full"
              >
                {save.isPending ? "Saving…" : "Save post"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-3xl border-border bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-xl">Delete post?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-semibold text-foreground">{deleteTarget?.title}</span> will be
              permanently deleted. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteTarget && remove.mutate(deleteTarget.id)}
            >
              {remove.isPending ? "Deleting…" : "Yes, delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}