// React Router 7: cada ruta declara su codigo con lazy, un chunk por pantalla
import { createBrowserRouter } from "react-router";

const router = createBrowserRouter([
  {
    path: "/panel",
    lazy: async () => {
      const { Panel } = await import("./rutas/Panel");
      return { Component: Panel };
    },
  },
]);
