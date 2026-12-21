// Cada nueva version fuerza una recarga, aunque el token calculado coincida:
const gatillo = createMemo(() => version(), undefined, { equals: false });
createEffect(() => { gatillo(); recargar(); });
