// Notifica siempre, incluso con el mismo valor:
const [ping, setPing] = createSignal(0, { equals: false });

// Igualdad a medida: notifica solo si cambia el id
const [item, setItem] = createSignal(dato, {
  equals: (prev, next) => prev.id === next.id,
});
