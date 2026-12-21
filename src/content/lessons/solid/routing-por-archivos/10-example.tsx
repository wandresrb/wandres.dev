// Equivalente aproximado de lo que FileRoutes genera:
import { Router, Route } from "@solidjs/router";
import { lazy } from "solid-js";

<Router root={Layout}>
  <Route path="/" component={lazy(() => import("./routes/index"))} />
  <Route path="/blog" component={lazy(() => import("./routes/blog"))} />
</Router>;
