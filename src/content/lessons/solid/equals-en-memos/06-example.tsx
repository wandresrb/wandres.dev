const superficial = (a: Record<string, unknown>, b: Record<string, unknown>) => {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
};

const perfil = createMemo(() => proyectar(usuario()), undefined, {
  equals: superficial,
});
