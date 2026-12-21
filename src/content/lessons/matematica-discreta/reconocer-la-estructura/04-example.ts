// La clave tiene que separar todo lo que separa la respuesta.
const clave = (p: Peticion) => JSON.stringify([p.ruta, p.idioma, p.version, p.rol])
