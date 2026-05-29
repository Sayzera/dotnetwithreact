import { Outlet } from "react-router-dom"

import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

/**
 * Root layout wrapping every authenticated page.
 * Sidebar + sticky header are rendered here; page content flows through <Outlet />.
 */
export function RootLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset>
        {/* Sticky top bar — SidebarTrigger lives here to toggle collapse */}
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
        </header>

        {/* React Router renders matched child route here */}
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}
