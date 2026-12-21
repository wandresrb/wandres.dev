// FileRoutes es una config: se compone con rutas manuales
import { Router, Route } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";

export default function App() {
  return (
    <Router root={Layout}>
      <FileRoutes />
      <Route path="/salud" component={() => <span>ok</span>} />
    </Router>
  );
}
