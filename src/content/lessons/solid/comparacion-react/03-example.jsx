// Solid: se recalcula solo si items() cambia, sin declarar dependencias
const total = createMemo(() => items().reduce((a, b) => a + b.precio, 0));
