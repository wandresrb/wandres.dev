const pedidos = [
  { id: 1, cliente: 'Ana', total: 120.5, estado: 'enviado', creado: '2026-07-01', notas: '', region: 'ES' },
  { id: 2, cliente: 'Luis', total: 0, estado: 'pendiente', creado: '2026-07-02', notas: 'urgente', region: 'PT' },
  { id: 3, cliente: 'Marta', total: 89.9, estado: 'enviado', creado: '2026-07-02', notas: '', region: 'ES' }
];
console.table(pedidos, ['id', 'cliente', 'total', 'estado']);
