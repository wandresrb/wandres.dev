// <Doble><A /><B /></Doble> compila, en esencia, a:
createComponent(Doble, {
  get children() {
    return [createComponent(A, {}), createComponent(B, {})];
  },
});
