escala.nice = (contador = 10) => {
  const paso = incrementoDeMarca(d0, d1, contador);
  d0 = Math.floor(d0 / paso) * paso;
  d1 = Math.ceil(d1 / paso) * paso;
  return escala;
};
