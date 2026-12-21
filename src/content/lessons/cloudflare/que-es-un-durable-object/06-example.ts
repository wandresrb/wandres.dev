const id = env.CONTADOR.idFromName("global");
const stub = env.CONTADOR.get(id);
const total = await stub.incrementar(); // llega al objeto unico
