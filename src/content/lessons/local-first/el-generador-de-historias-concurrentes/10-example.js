function generarHistoria(r, n = 3, largo = 40) {
  const h = [];
  for (let k = 0; k < largo; k += 1) {
    const replica = Math.floor(r() * n);
    if (r() < 0.5) {
      const clase = r() < 0.7 ? 'anadir' : 'borrar';
      const op = { clase, valor: Math.floor(r() * 5), etiqueta: `${replica}-${k}` };
      h.push({ clase: 'local', replica, op });
    } else {
      h.push({ clase: 'entrega', replica, destino: Math.floor(r() * n),
        indice: Math.floor(r() * 8), duplicado: r() < 0.15, reloj: k });
    }
  }
  return h;
}
