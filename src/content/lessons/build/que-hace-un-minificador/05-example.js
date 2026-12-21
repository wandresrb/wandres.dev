// El mismo simbolo "a" se reutiliza en ambitos hermanos que nunca coexisten
function primero(usuario) { return usuario.id; }    // usuario pasa a ser a
function segundo(carrito) { return carrito.total; } // carrito tambien a
// Minificado: function primero(a){return a.id}function segundo(a){return a.total}
