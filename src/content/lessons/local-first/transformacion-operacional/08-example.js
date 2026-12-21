// Borrado frente a borrado: los rangos pueden solaparse o desaparecer
function transformarDeleteDelete(a, b) {
  if (a.pos >= b.pos + b.largo) return { ...a, pos: a.pos - b.largo };
  if (a.pos + a.largo <= b.pos) return a;
  const solapado = Math.min(a.pos + a.largo, b.pos + b.largo) - Math.max(a.pos, b.pos);
  const restante = a.largo - solapado;
  if (restante <= 0) return { tipo: "vacia" };          // b ya lo borro todo
  return { ...a, pos: Math.min(a.pos, b.pos), largo: restante };
}
