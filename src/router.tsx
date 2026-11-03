import { QueryClient } from "@tanstack/react-query"
import { createRouter } from "@tanstack/react-router"

import { NotFound } from "@/components/NotFound"
import { routeTree } from "./routeTree.gen"

export function getRouter() {
  // Created per call, not at module scope: on the server this runs once per
  // request, and a shared client would leak one visitor's data to another.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
      },
    },
  })

  return createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
    scrollRestoration: true,
    defaultNotFoundComponent: NotFound,
  })
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
