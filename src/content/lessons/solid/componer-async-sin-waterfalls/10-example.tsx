import { SuspenseList } from "solid-js";

// carga en paralelo por debajo, revela de arriba abajo en orden
<SuspenseList revealOrder="forwards">
  <Suspense fallback={<Skeleton />}><Perfil /></Suspense>
  <Suspense fallback={<Skeleton />}><Notificaciones /></Suspense>
</SuspenseList>
