// una pista de ubicacion al obtener el stub
const id = env.SALA.idFromName("sala:eu-42");
const stub = env.SALA.get(id, { locationHint: "weur" });
