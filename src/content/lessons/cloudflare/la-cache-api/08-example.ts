const delOrigen = await fetch(peticionAlOrigen);

const paraCachear = new Response(delOrigen.body, delOrigen);
paraCachear.headers.set("cache-control", "public, s-maxage=600");
paraCachear.headers.delete("set-cookie");

ctx.waitUntil(cache.put(clave, paraCachear.clone()));
