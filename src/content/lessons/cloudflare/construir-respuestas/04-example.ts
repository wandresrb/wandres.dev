const original = await fetch("https://origen.example.com/pagina");
const respuesta = new Response(original.body, original);
respuesta.headers.set("X-Servido-Por", "mi-worker");
return respuesta;
