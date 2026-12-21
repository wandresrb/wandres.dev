// dos Workers distintos, misma sala, mismo objeto exacto
const id = env.SALA.idFromName(`sala:${salaId}`);
const stub = env.SALA.get(id);
await stub.entrar(usuario);
