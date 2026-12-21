function memoMedido(nombre, fn, opciones) {
  let evaluaciones = 0, cortes = 0;
  const envuelta = (prev) => {
    evaluaciones++;
    const v = fn(prev);
    const iguales = opciones?.iguales ?? Object.is;
    if (iguales(prev, v)) cortes++;
    return v;
  };
  const m = memo(envuelta, opciones);
  m.estadisticas = () => ({ nombre, evaluaciones, cortes, tasa: cortes / evaluaciones });
  return m;
}
