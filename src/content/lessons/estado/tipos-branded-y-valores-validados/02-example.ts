type UsuarioId = string;
type PedidoId = string;

function cancelar(pedido: PedidoId) { /* ... */ }

const usuario: UsuarioId = "u_42";
cancelar(usuario); // compila: para el compilador ambos son string
