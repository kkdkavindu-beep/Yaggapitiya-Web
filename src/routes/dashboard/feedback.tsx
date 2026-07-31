import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/dashboard/feedback")({
  head: () => ({
    meta: [
      { title: "Messages — Yaggapitiya Junction Admin" },
      { name: "description", content: "Contact form submissions from the website." },
      { property: "og:title", content: "Messages — Yaggapitiya Junction Admin" },
      { property: "og:description", content: "Contact form submissions." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FeedbackAdmin,
});

function FeedbackAdmin() {
  const { data: messages = [] } = useQuery({
    queryKey: ["feedback"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div>
      <h2 className="font-display text-xl font-semibold">Messages ({messages.length})</h2>
      {messages.length === 0 ? (
        <p className="mt-6 text-muted-foreground">No messages yet.</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {messages.map((m) => (
            <li key={m.id} className="rounded-2xl border border-border/70 bg-card p-6">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{m.subject}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {m.name} · {m.email}
                    {m.phone ? ` · ${m.phone}` : ""}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(m.created_at).toLocaleDateString("en-GB")}
                </span>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {m.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}