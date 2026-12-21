// Casi cero CPU: los bytes fluyen y el Worker solo cambia cabeceras.
const origen = await fetch(destino, req);
const salida = new Response(origen.body, origen);
salida.headers.set("x-servido-por", "edge");
return salida;
