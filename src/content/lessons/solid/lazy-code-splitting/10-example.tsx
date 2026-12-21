import { lazy } from "solid-js";
import { Router, Route } from "@solidjs/router";

const Inicio = lazy(() => import("./paginas/Inicio"));
const Ajustes = lazy(() => import("./paginas/Ajustes"));

<Router root={Layout}>
  <Route path="/" component={Inicio} />
  <Route path="/ajustes" component={Ajustes} />
</Router>;
