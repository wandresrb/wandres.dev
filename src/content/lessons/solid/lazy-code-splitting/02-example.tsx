import { lazy, Suspense } from "solid-js";

const Panel = lazy(() => import("./Panel")); // ámbito de módulo, identidad estable

function App() {
  return (
    <Suspense fallback={<Esqueleto />}>
      <Panel />
    </Suspense>
  );
}
