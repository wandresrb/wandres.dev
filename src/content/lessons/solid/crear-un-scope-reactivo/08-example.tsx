import { createRoot, useContext, onCleanup } from "solid-js";

function dentroDeUnComponente() {
  // La raiz hereda el contexto del componente que la abre...
  const dispose = createRoot((d) => {
    const tema = useContext(TemaContext); // ...por eso esto resuelve bien
    createEffect(() => document.body.dataset.tema = tema());
    return d;
  });
  onCleanup(dispose); // pero su muerte hay que atarla a mano
}
