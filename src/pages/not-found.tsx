import { Link } from "react-router-dom"

import { PageWrapper } from "@/components/page-wrapper"
import { Button } from "@/components/ui/button"

/** Rendered when no route matches — always register as the catch-all route */
export function NotFoundPage() {
  return (
    <PageWrapper className="items-center justify-center text-center">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="text-muted-foreground">This page does not exist.</p>
      <Button asChild variant="outline">
        <Link to="/">Go home</Link>
      </Button>
    </PageWrapper>
  )
}
