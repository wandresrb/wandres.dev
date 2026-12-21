import { createSignal, onMount, Show, lazy, Suspense } from 'solid-js';

// El modulo con Three.js no entra en el paquete inicial
const EscenaReal = lazy(() => import('./Escena.jsx'));

export default function VisorDiferido() {
  const [activo, setActivo] = createSignal(false);
  let hueco;

  onMount(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setActivo(true);
        io.disconnect();
      },
      { rootMargin: '200px' },   // empieza a cargar antes de que se vea
    );
    io.observe(hueco);
  });

  return (
    <div ref={hueco} class="visor-hueco">
      <Show
        when={activo()}
        fallback={<img src="/producto-estatico.avif" alt="Silla Kompas vista de tres cuartos" />}
      >
        <Suspense fallback={<p>Cargando el visor interactivo…</p>}>
          <EscenaReal />
        </Suspense>
      </Show>
    </div>
  );
}
