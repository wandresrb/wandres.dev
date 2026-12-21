const total = memo(() => elementos().reduce((s, e) => s + e.precio, 0));
const resumen = memo(() => `${elementos().length} elementos, ${total()} euros`);
