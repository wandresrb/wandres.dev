// salida conceptual del compilador
createComponent(Doble, {
  get children() {
    return createComponent(Contador, {});
  },
});
