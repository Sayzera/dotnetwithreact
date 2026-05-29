import { RouterProvider } from "react-router-dom"

import { router } from "@/routes"

/** App entry point — delegates all routing to the central router config */
export function App() {
  return <RouterProvider router={router} />
}

export default App
