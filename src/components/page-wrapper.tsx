import { cn } from "@/lib/utils"

interface PageWrapperProps {
  children: React.ReactNode
  className?: string
}

/** Consistent page-level container — use inside SidebarInset's <main> */
export function PageWrapper({ children, className }: PageWrapperProps) {
  return (
    <main className={cn("flex flex-1 flex-col gap-4 p-4", className)}>
      {children}
    </main>
  )
}
