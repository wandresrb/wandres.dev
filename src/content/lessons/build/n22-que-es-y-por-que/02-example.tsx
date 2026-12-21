// Antes: la ruta pesada viaja en el bundle inicial de todos
import Settings from "./rutas/Settings.tsx";

// Despues: la ruta se difiere en su propio chunk, bajo demanda
const Settings = lazy(() => import("./rutas/Settings.tsx"));
