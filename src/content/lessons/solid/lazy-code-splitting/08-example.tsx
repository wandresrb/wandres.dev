const Ajustes = lazy(() => import("./Ajustes"));

// Calienta el chunk antes de que el usuario abra el panel.
<button onMouseEnter={() => Ajustes.preload()} onClick={abrir}>
  Ajustes
</button>;
