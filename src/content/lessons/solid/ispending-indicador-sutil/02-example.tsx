import { createSignal, Suspense, useTransition } from "solid-js";

function Panel() {
  const [pending, start] = useTransition();
  const [pestana, setPestana] = createSignal("resumen");

  return (
    <section aria-busy={pending()} classList={{ atenuado: pending() }}>
      <Tabs onChange={(t) => start(() => setPestana(t))} />
      <Suspense fallback={<Skeleton />}>
        <Contenido tab={pestana()} />
      </Suspense>
    </section>
  );
}
