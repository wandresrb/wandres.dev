// TanStack Router: adelanta el chunk de la ruta al detectar la intencion
const router = createRouter({
  routeTree,
  defaultPreload: "intent", // precarga al enfocar o rozar el enlace
});
