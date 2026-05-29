import { createBrowserRouter } from "react-router-dom"

import { RootLayout } from "@/layouts/root-layout"
import { DashboardPage } from "@/pages/dashboard"
import { NotFoundPage } from "@/pages/not-found"

/**
 * Central route config.
 * All authenticated pages are nested under RootLayout so they share
 * the sidebar and header without re-rendering them on navigation.
 */
export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
    ],
  },
  {
    // Catch-all — rendered outside RootLayout so 404 is a full blank page
    path: "*",
    element: <NotFoundPage />,
  },
])
