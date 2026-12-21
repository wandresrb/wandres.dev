const tx = db.transaction("notas", "readwrite");
const notas = tx.objectStore("notas");

// MAL: la red devuelve el control al bucle de eventos
const respuesta = await fetch("/api/plantilla");
notas.put(await respuesta.json()); // TransactionInactiveError

// BIEN: primero lo externo, despues la transaccion
const plantilla = await (await fetch("/api/plantilla")).json();
const tx2 = db.transaction("notas", "readwrite");
tx2.objectStore("notas").put(plantilla);
tx2.commit();
