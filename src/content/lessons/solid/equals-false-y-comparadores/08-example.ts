type Item = { id: string; nombre: string; version: number };

// Notifica solo si cambia la version; ignora reasignaciones equivalentes:
const [item, setItem] = createSignal<Item>(inicial, {
  equals: (prev, next) => prev.version === next.version,
});

// Igualdad superficial por claves:
const superficial = <O extends Record<string, unknown>>(a: O, b: O) => {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
};
const [perfil, setPerfil] = createSignal(dato, { equals: superficial });
