const objeto = await env.MEDIA.get(clave);
if (!objeto) return new Response('no encontrado', { status: 404 });

const cabeceras = new Headers();
objeto.writeHttpMetadata(cabeceras); // tipo, codificacion, cache
cabeceras.set('etag', objeto.httpEtag);

// el cuerpo se transmite: el Worker nunca sostiene el fichero entero
return new Response(objeto.body, { headers: cabeceras });
