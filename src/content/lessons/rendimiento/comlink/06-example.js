await analisis.procesarLote(
  datos,
  Comlink.proxy((hechos, total) => {
    barra.value = hechos / total;
  }),
);
