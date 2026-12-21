// Adelantar la descarga al pasar el raton; montar al hacer clic
const precargarEditor = () => import("./Editor");

<button
  onMouseEnter={precargarEditor}
  onFocus={precargarEditor}
  onClick={() => setAbierto(true)}
>
  Abrir editor
</button>
