// la primera peticion decide donde vive el objeto: acércalo a su gente
const id = env.SALA.idFromName(`sala:${sala}`);
const stub = env.SALA.get(id, { locationHint: "weur" });
