loader: async () => {
  const res = await fetch('https://api.ejemplo.com/autores');
  const lista = await res.json();
  return Object.fromEntries(
    lista.map((autor) => [autor.slug, { nombre: autor.nombre }]),
  );
}
