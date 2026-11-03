import { QueryClientProvider, type QueryClient } from "@tanstack/react-query"
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router"
import { Toaster } from "sonner"

import "@fontsource-variable/inter"
import appCss from "@/styles/globals.css?url"
import { NotFound } from "@/components/NotFound"
import { AuthProvider } from "@/providers/auth-provider"
import { THEME_SCRIPT, ThemeProvider } from "@/providers/theme-provider"

// The QueryClient is made per request in getRouter() and handed down as router
// context, so every route and the provider below read the same one.
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "DbExam" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/db.png" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
})

function RootComponent() {
  const { queryClient } = Route.useRouteContext()

  return (
    // The theme script sets the `dark` class before React hydrates.
    <html lang="mk" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="min-h-screen bg-white antialiased selection:bg-primary-100 selection:text-primary-800 lg:overflow-y-hidden dark:bg-gray-950">
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <AuthProvider>
              <Outlet />
              <Toaster
                position="bottom-center"
                richColors
                expand
                toastOptions={{
                  classNames: {
                    toast: "app-toast",
                    title: "app-toast-title",
                    description: "app-toast-description",
                    error: "app-toast-error",
                  },
                }}
              />
            </AuthProvider>
          </ThemeProvider>
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  )
}
