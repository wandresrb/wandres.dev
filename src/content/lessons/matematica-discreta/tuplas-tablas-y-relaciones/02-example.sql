SELECT * FROM pedidos, clientes;                             -- el producto entero
SELECT * FROM pedidos JOIN clientes ON pedidos.cliente = clientes.id;
