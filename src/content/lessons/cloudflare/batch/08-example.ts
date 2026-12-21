// si la segunda sentencia viola una restriccion, la primera tambien se revierte
await env.DB.batch([
  env.DB.prepare('UPDATE cuentas SET saldo = saldo - ? WHERE id = ?').bind(monto, origen),
  env.DB.prepare('UPDATE cuentas SET saldo = saldo + ? WHERE id = ?').bind(monto, destino),
]);
