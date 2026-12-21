// src/app.tsx
import { Router } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";
import { Suspense } from "solid-js";
import { SesionProvider } from "./SesionProvider";

export default function App() {
  return (
    <Router
      root={(props) => (
        <SesionProvider>
          <Suspense>{props.children}</Suspense>
        </SesionProvider>
      )}
    >
      <FileRoutes />
    </Router>
  );
}
