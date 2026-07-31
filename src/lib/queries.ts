import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type MenuItem = {
  id: string;
  name: string;
  image: string | null;
  category: string;
  description: string;
  ingredients: string | null;
  price: number;
  available: boolean;
  featured: boolean;
};

export type Post = {
  id: string;
  title: string;
  subtitle: string | null;
  content: string;
  image1: string | null;
  image2: string | null;
  image3: string | null;
  tags: string[];
  author_name: string;
  published: boolean;
  created_at: string;
};

export const menuQuery = queryOptions({
  queryKey: ["menu_items"],
  queryFn: async (): Promise<MenuItem[]> => {
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw error;
    return (data ?? []) as MenuItem[];
  },
});

export const postsQuery = (includeDrafts = false) =>
  queryOptions({
    queryKey: ["posts", includeDrafts],
    queryFn: async (): Promise<Post[]> => {
      let q = supabase.from("posts").select("*").order("created_at", { ascending: false });
      if (!includeDrafts) q = q.eq("published", true);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as Post[];
    },
  });

export const postQuery = (id: string) =>
  queryOptions({
    queryKey: ["post", id],
    queryFn: async (): Promise<Post | null> => {
      const { data, error } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return (data as Post) ?? null;
    },
  });

export const postStatsQuery = queryOptions({
  queryKey: ["post_stats"],
  staleTime: 60_000,
  queryFn: async () => {
    const [likes, comments] = await Promise.all([
      supabase.from("likes").select("post_id,user_id"),
      supabase.from("comments").select("post_id"),
    ]);
    const likeCounts: Record<string, number> = {};
    const likedBy: Record<string, string[]> = {};
    for (const l of likes.data ?? []) {
      likeCounts[l.post_id] = (likeCounts[l.post_id] ?? 0) + 1;
      (likedBy[l.post_id] ??= []).push(l.user_id);
    }
    const commentCounts: Record<string, number> = {};
    for (const c of comments.data ?? []) {
      commentCounts[c.post_id] = (commentCounts[c.post_id] ?? 0) + 1;
    }
    return { likeCounts, likedBy, commentCounts };
  },
});

export const commentsQuery = (postId: string) =>
  queryOptions({
    queryKey: ["comments", postId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("comments")
        .select("id, comment, created_at, user_id, profiles(id, name, avatar)")
        .eq("post_id", postId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((c) => ({
        id: c.id,
        comment: c.comment,
        created_at: c.created_at,
        user_id: c.user_id,
        author: (c.profiles as { id: string; name: string; avatar: string | null } | null) ??
          { id: c.user_id, name: "Guest", avatar: null },
      }));
    },
  });

export function formatPrice(value: number) {
  return `Rs ${Number(value).toLocaleString("en-LK", { minimumFractionDigits: 0 })}`;
}