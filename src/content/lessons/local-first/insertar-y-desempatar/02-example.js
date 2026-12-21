function insertar(rep, padre, valor) {
  rep.reloj += 1;                                // regla uno: emitir sube el reloj
  const op = {
    tipo: "insertar",
    id: { contador: rep.reloj, replica: rep.replica },
    padre,
    valor
  };
  aplicar(rep, op);
  return op;                                     // se devuelve para difundirla
}
