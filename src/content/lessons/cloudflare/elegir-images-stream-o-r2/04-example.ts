const clave = new URL(request.url).pathname.slice(1);
const destino = await resolverProveedor(clave, env);
return fetch(destino, { cf: { cacheEverything: true } });
