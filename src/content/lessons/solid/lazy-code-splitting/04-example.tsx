// Componente con nombre: reempaqueta el módulo para que lazy encuentre un default.
const Panel = lazy(() =>
  import("./widgets").then((m) => ({ default: m.Panel })),
);
