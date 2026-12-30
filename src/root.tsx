import * as Sentry from "@sentry/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useNavigation,
  useRouteError,
} from "react-router";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorComponent from "./components/Error";
import NotFound from "./components/Error/NotFound";
import Footer from "./components/Footer";
import Nav from "./components/navigation/Nav";
import SearchProvider from "./components/Search/SearchProvider";
import "./index.css";

export const meta = () => [{ title: "GamerGG" }];

export function Layout({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const navigation = useNavigation();

  return (
    <html lang="en" className="dark">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#101512" />
        <link rel="manifest" href="/icons/site.webmanifest" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <link rel="icon" href="/icons/favicon.ico" sizes="any" />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/icons/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/icons/favicon-16x16.png"
        />
        <link rel="preconnect" href="https://fonts.bunny.net" />
        <link
          href="https://fonts.bunny.net/css?family=work-sans:400,500,600,700,800,900"
          rel="stylesheet"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <a href="#main-content" className="sr-only fixed top-3 left-3 z-50 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus-visible:outline-2 focus-visible:outline-ring">Skip to content</a>
        {navigation.state === "loading" ? (
          <div
            role="progressbar"
            aria-label="Loading page"
            className="fixed inset-x-0 top-0 z-50 h-1 bg-primary animate-pulse"
          />
        ) : null}
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <SearchProvider>
              <main id="main-content" className="App relative flex min-h-dvh w-full flex-1 flex-col pt-[calc(5.5rem+env(safe-area-inset-top))]">
                <Nav />
                <section className="flex min-w-0 flex-grow">{children}</section>
                <Footer />
              </main>
            </SearchProvider>
          </TooltipProvider>
        </QueryClientProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  useEffect(() => {
    if (!isRouteErrorResponse(error)) Sentry.captureException(error);
  }, [error]);

  if (isNotFound) {
    return (
      <NotFound
        message={typeof error.data === "string" ? error.data : undefined}
      />
    );
  }
  return <ErrorComponent />;
}
