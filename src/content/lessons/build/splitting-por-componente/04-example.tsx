// Solid: misma forma, el limite decide que mostrar mientras el chunk llega
import { lazy, Suspense } from "solid-js";

const GraficaPesada = lazy(() => import("./GraficaPesada"));

function Panel() {
  return (
    <Suspense fallback={<div class="esqueleto-grafica" />}>
      <GraficaPesada />
    </Suspense>
  );
}
