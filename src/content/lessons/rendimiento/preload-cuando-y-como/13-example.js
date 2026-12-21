// La peticion real reutiliza la precarga si el modo coincide.
const datos = await fetch('/api/panel-inicial.json').then((r) => r.json());
