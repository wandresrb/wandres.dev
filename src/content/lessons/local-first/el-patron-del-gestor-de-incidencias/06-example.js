// El filtro de permisos y el filtro de entrega son el mismo filtro
function entregarDelta(delta, cliente) {
  const visible = delta.acciones.filter((a) =>
    cliente.gruposSuscritos.includes(a.grupo)
  );
  if (visible.length) enviar(cliente, { acciones: visible, seq: delta.seq });
}
