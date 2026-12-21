const [id, setId] = createSignal<number | undefined>();

const [usuario] = createResource(id, traerUsuarioPorId);
// mientras id() sea undefined, no hay peticion: el resource espera
setId(7); // ahora la fuente es truthy: arranca la primera carga
