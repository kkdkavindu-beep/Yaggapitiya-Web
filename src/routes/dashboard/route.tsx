import { useEffect } from "react";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/dashboard")({
  component: DashboardLayout,
});

const tabs = [
  { to: "/dashboard", label: "Menu" },
  { to: "/dashboard/posts", label: "News" },
  { to: "/dashboard/feedback", label: "Messages" },
];

function DashboardLayout() {
  const { isAdmin, loading, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/auth", replace: true });
    else if (!isAdmin) navigate({ to: "/", replace: true });
  }, [loading, user, isAdmin, navigate]);

  if (loading || !isAdmin) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <Skeleton className="h-4 w-16 rounded-full" />
        <Skeleton className="mt-4 h-10 w-48 rounded-xl" />
        <div className="mt-8 flex gap-2">
          <Skeleton className="h-8 w-20 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.36em] text-primary">
            Admin
          </p>
          <h1 className="mt-3 truncate font-display text-3xl font-black uppercase sm:text-4xl">
            Dashboard
          </h1>
        </div>
      </header>

      <nav className="mt-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            activeOptions={{ exact: t.to === "/dashboard" }}
            activeProps={{ className: "border-primary bg-primary text-primary-foreground" }}
            inactiveProps={{ className: "border-border text-muted-foreground hover:text-foreground" }}
            className="rounded-full border px-4 py-1.5 text-sm transition-colors"
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <div className="mt-10">
        <Outlet />
      </div>
    </div>
  );
}