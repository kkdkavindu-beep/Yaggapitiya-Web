import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Home, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider } from "@/lib/auth";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Toaster } from "@/components/ui/sonner";
import hero from "@/assets/hero.jpg";
import logo from "@/assets/yj-logo.jpg";

function NotFoundComponent() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4">
      {/* Background */}
      <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-10" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/90 to-background/70" />

      <div className="relative max-w-md text-center">
        <img
          src={logo}
          alt="Yaggapitiya Junction"
          className="mx-auto h-14 w-auto rounded-xl object-cover opacity-80"
        />
        <p className="mt-8 font-display text-xs font-semibold uppercase tracking-[0.42em] text-primary">
          Error 404
        </p>
        <h1 className="mt-4 font-display text-[clamp(3rem,12vw,7rem)] font-black uppercase leading-none">
          Lost?
        </h1>
        <p className="mt-5 text-muted-foreground">
          This page doesn't exist. Maybe you were looking for the menu or our story?
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild className="rounded-full px-7 shadow-[var(--shadow-glow)]">
            <Link to="/"><Home className="mr-2 h-4 w-4" /> Go Home</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full border-border px-7 bg-transparent hover:bg-secondary">
            <Link to="/menu"><Utensils className="mr-2 h-4 w-4" /> View Menu</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Yaggapitiya Junction by Galax" },
      {
        name: "description",
        content:
          "A modern café and restaurant where great food meets great moments. Coffee, grills and slow evenings.",
      },
      { name: "author", content: "Yaggapitiya Junction by Galax" },
      { property: "og:title", content: "Yaggapitiya Junction by Galax" },
      {
        property: "og:description",
        content: "Where great food meets great moments — café, kitchen and coffee bar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;800;900&family=Manrope:wght@300;400;500;600;700&display=swap",
      },
      { rel: "icon", href: "/favicon.jpg", type: "image/jpeg" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
          <Navbar />
          <main className="flex-1 pt-[68px]">
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
          </main>
          <Footer />
        </div>
        <Toaster position="top-center" />
      </AuthProvider>
    </QueryClientProvider>
  );
}
