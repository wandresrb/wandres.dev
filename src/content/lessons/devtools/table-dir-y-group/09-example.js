function procesar(pedidos) {
  console.groupCollapsed(`Procesando ${pedidos.length} pedidos`);
  for (const p of pedidos) {
    console.groupCollapsed(`Pedido ${p.id} de ${p.cliente}`);
    console.log('total', p.total);
    if (p.total === 0) console.warn('total en cero');
    console.groupEnd();
  }
  console.groupEnd();
}
procesar(pedidos);
