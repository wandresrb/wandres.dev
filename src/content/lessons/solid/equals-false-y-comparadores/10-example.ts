// PELIGRO: iguala por id, pero el nombre puede cambiar sin notificar
const [u, setU] = createSignal(user, { equals: (a, b) => a.id === b.id });
setU({ ...user, nombre: "otro" }); // mismo id -> la vista NO se actualiza
