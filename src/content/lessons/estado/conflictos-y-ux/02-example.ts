// Concurrencia optimista: el cliente declara la version que creyo editar
const res = await fetch(url, {
  method: "PUT",
  headers: { "If-Match": etag }, // la revision base sobre la que edite
  body: JSON.stringify(cambio),
});

if (res.status === 409) {
  const fresco = await api.leer(url); // el mundo cambio: trae lo nuevo
  resolverConflicto(cambio, fresco);   // fusionar, preguntar o descartar
}
