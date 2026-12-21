// Suscripcion con caducidad, espera de la primera sincronizacion y baja
const sub = await db.syncStream("list_todos", { list_id: "abc123" })
  .subscribe({ ttl: 3600 });
await sub.waitForFirstSync();
sub.unsubscribe();

// En React, la consulta puede esperar a que el flujo haya llegado
const { data } = useQuery("SELECT * FROM todos WHERE list_id = ?", [listId], {
  streams: [{ name: "list_todos", parameters: { list_id: listId }, waitForStream: true }],
});
