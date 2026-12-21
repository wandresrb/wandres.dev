import { useTransition } from "solid-js";

const [pending, start] = useTransition();

// La escritura entra en la rama pendiente; la vista actual no parpadea.
// El planificador canjea cuando toda la rama resuelve.
start(() => setRuta("/perfil"));
