// Sin anotar, la inferencia es demasiado estrecha
const [malo] = createStore({ tags: [] }); // tags: never[] -> no admite strings

// Solución: genérico explícito, o anotar la semilla
const [bien] = createStore<{ tags: string[] }>({ tags: [] });
