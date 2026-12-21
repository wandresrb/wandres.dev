// Un unico patron: describir el resultado, no suscribirse a eventos.
const observable = liveQuery(() =>
  db.amigos.where("edad").between(50, 75).toArray()
);

const suscripcion = observable.subscribe({
  next: (resultado) => pintar(resultado),
  error: (e) => registrar(e),
});

// Y la regla que casi nadie lee: dentro del consultor solo
// se esperan promesas de la propia libreria.
const hash = liveQuery(async () => {
  const amigos = await db.amigos.toArray();
  const bytes = new TextEncoder().encode(JSON.stringify(amigos));
  return await Dexie.waitFor(crypto.subtle.digest("SHA-1", bytes));
});
