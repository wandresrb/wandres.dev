// Un memo que siempre emite, incluso si el valor no cambia:
const latido = createMemo(() => fuente(), undefined, { equals: false });
