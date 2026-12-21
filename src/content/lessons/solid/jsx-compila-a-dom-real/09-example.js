const ui = _createComponent(Boton, {
  get color() { return color(); },   // getter: preserva la reactividad
  children: "Ir",
});
