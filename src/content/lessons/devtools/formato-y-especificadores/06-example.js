const canal = (nombre, color) => (...args) =>
  console.debug(`%c${nombre}`, `background:${color};color:#11111b;padding:1px 5px;border-radius:3px`, ...args);

const red = canal('RED', '#f9e2af');
const estado = canal('ESTADO', '#89b4fa');
const auth = canal('AUTH', '#cba6f7');

red('GET /pedidos', 200);
estado('carrito ->', { items: 3 });
auth('token renovado');
