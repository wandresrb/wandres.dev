function Documento() {
  const alPresionar = (e: KeyboardEvent) => {
    if (e.key === "Escape") cerrar();
  };
  document.addEventListener("keydown", alPresionar);
  onCleanup(() => document.removeEventListener("keydown", alPresionar)); // en el cuerpo, se limpia al desmontar
  return <dialog>...</dialog>;
}
