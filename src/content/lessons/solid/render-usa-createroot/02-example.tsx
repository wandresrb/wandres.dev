// Version simplificada del render real de solid-js/web
function render(code, element, options = {}) {
  let disposer;
  createRoot((dispose) => {
    disposer = dispose;
    insert(element, code()); // ejecuta el componente e inserta su salida
  }, options.owner);         // owner opcional para heredar contexto
  return () => {
    disposer();              // destruye toda la reactividad de la app
    element.textContent = ""; // y limpia el DOM del contenedor
  };
}
