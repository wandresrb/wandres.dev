// router — cada ruta es un limite de carga; su JS no entra en el arranque
const routes = [
  { path: "/", component: () => import("./pages/Landing") },
  { path: "/panel", component: () => import("./pages/Panel") },
  { path: "/informes", component: () => import("./pages/Informes") },
];
