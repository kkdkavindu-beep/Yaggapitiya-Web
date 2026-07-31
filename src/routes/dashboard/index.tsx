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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageField } from "@/components/site/ImageField";
import { menuQuery, formatPrice, type MenuItem } from "@/lib/queries";
import { resolveImage } from "@/lib/images";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "Menu Management — Yaggapitiya Junction Admin" },
      { name: "description", content: "Create, edit and remove menu items." },
      { property: "og:title", content: "Menu Management — Yaggapitiya Junction Admin" },
      { property: "og:description", content: "Create, edit and remove menu items." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MenuAdmin,
});

const CATEGORIES = ["Mains", "Sides", "Breakfast", "Beverages", "Desserts", "Snacks"] as const;

type Draft = Omit<MenuItem, "id"> & { id?: string };

const empty: Draft = {
  name: "",
  image: "",
  category: "Mains",
  description: "",
  ingredients: "",
  price: 0,
  available: true,
  featured: false,
};

function MenuAdmin() {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery(menuQuery);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);

  const save = useMutation({
    mutationFn: async (d: Draft) => {
      const payload = {
        name: d.name.trim().slice(0, 120),
        image: d.image?.trim() || null,
        category: d.category.trim().slice(0, 60) || "Mains",
        description: d.description.trim().slice(0, 600),
        ingredients: d.ingredients?.trim().slice(0, 600) || null,
        price: Number(d.price) || 0,
        available: d.available,
        featured: d.featured,
      };
      if (!payload.name) throw new Error("Name is required");
      const { error } = d.id
        ? await supabase.from("menu_items").update(payload).eq("id", d.id)
        : await supabase.from("menu_items").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      setDraft(null);
      qc.invalidateQueries({ queryKey: ["menu_items"] });
      toast.success("Menu saved.");
    },
    onError: (e: Error) => toast.error(e.message || "Could not save item."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("menu_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      setDeleteTarget(null);
      qc.invalidateQueries({ queryKey: ["menu_items"] });
      toast.success("Item deleted.");
    },
    onError: () => toast.error("Could not delete item."),
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl font-semibold">Menu items ({items.length})</h2>
        <Button onClick={() => setDraft({ ...empty })} className="rounded-full">
          <Plus className="mr-1.5 h-4 w-4" /> Add item
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex gap-4 rounded-2xl border border-border/70 bg-card p-4"
          >
            <img
              src={resolveImage(item.image)}
              alt=""
              className="h-20 w-20 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{item.name}</p>
              <p className="text-sm text-primary">{formatPrice(item.price)}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="rounded-full">
                  {item.category}
                </Badge>
                {item.featured && <Badge className="rounded-full">Featured</Badge>}
                {!item.available && (
                  <Badge variant="outline" className="rounded-full">
                    Sold out
                  </Badge>
                )}
              </div>
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full border-border"
                  onClick={() => setDraft({ ...item })}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full border-border text-destructive hover:bg-destructive/10"
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Dialog */}
      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto rounded-3xl border-border bg-card">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {draft?.id ? "Edit item" : "New item"}
            </DialogTitle>
          </DialogHeader>
          {draft && (
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="m-name">Name</Label>
                <Input
                  id="m-name"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="rounded-xl bg-secondary/50"
                />
              </div>
              <ImageField
                label="Image"
                value={draft.image ?? ""}
                onChange={(image) => setDraft({ ...draft, image })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="m-cat">Category</Label>
                  <Select
                    value={CATEGORIES.includes(draft.category as typeof CATEGORIES[number]) ? draft.category : "custom"}
                    onValueChange={(val) => {
                      if (val !== "custom") setDraft({ ...draft, category: val });
                    }}
                  >
                    <SelectTrigger id="m-cat" className="rounded-xl bg-secondary/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {/* Allow custom value override */}
                  {!CATEGORIES.includes(draft.category as typeof CATEGORIES[number]) && (
                    <Input
                      value={draft.category}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                      placeholder="Custom category"
                      className="rounded-xl bg-secondary/50"
                    />
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="m-price">Price (Rs)</Label>
                  <Input
                    id="m-price"
                    type="number"
                    value={draft.price}
                    onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
                    className="rounded-xl bg-secondary/50"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="m-desc">Description</Label>
                <Textarea
                  id="m-desc"
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="rounded-xl bg-secondary/50"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="m-ing">Ingredients</Label>
                <Textarea
                  id="m-ing"
                  rows={2}
                  value={draft.ingredients ?? ""}
                  onChange={(e) => setDraft({ ...draft, ingredients: e.target.value })}
                  className="rounded-xl bg-secondary/50"
                />
              </div>
              <div className="flex flex-wrap gap-8">
                <div className="flex items-center gap-3">
                  <Switch
                    id="m-avail"
                    checked={draft.available}
                    onCheckedChange={(available) => setDraft({ ...draft, available })}
                  />
                  <Label htmlFor="m-avail">Available</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    id="m-feat"
                    checked={draft.featured}
                    onCheckedChange={(featured) => setDraft({ ...draft, featured })}
                  />
                  <Label htmlFor="m-feat">Featured</Label>
                </div>
              </div>
              <Button
                onClick={() => save.mutate(draft)}
                disabled={save.isPending}
                className="mt-2 rounded-full"
              >
                {save.isPending ? "Saving…" : "Save item"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-3xl border-border bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-xl">Delete item?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-semibold text-foreground">{deleteTarget?.name}</span> will be
              permanently removed from the menu. This cannot be undone.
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