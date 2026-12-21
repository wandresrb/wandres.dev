// Cada mecanismo indexa de una forma distinta, y esa es la diferencia real
localStorage.setItem("tema", "oscuro");                   // cadena a cadena
await cache.put(new Request("/api/v1/perfil"), respuesta); // recurso a recurso
const raiz = await navigator.storage.getDirectory();       // ruta a archivo
const archivo = await raiz.getFileHandle("datos.sqlite", { create: true });
