// La puerta interna, desde el Worker: una capacidad, no una credencial.
await env.BUCKET.put("saludo.txt", "hola");
const obj = await env.BUCKET.get("saludo.txt");
