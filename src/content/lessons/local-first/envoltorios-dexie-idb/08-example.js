// Una consulta viva: se reevalua sola cuando alguien escribe lo que observa.
const observable = Dexie.liveQuery(() => db.docs.where("autorId").equals(3).toArray());
