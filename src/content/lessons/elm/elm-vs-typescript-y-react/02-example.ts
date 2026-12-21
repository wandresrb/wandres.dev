// La anotacion es una promesa, no una comprobacion
const usuario = JSON.parse(cuerpo) as Usuario;
console.log(usuario.perfil.nombre.toUpperCase());
// Si el servidor omitio perfil, esto falla en produccion
// y ninguna configuracion estricta lo habria impedido
