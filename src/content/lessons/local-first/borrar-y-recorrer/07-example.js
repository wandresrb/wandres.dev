function texto(rep) {
  let s = "";
  for (const n of rep.lista) if (!n.borrado) s += n.valor;
  return s;
}
