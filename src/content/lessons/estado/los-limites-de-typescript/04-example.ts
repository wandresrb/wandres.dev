// El tipo garantiza la forma del estado; esta propiedad garantiza su coherencia
test("el total siempre iguala la suma de líneas menos el descuento", () => {
  comprobarParaTodo(secuenciasDeAcciones(), (acciones) => {
    const final = acciones.reduce(reducir, estadoInicial);
    const suma = final.lineas.reduce((a, l) => a + l.precio * l.unidades, 0);
    return final.total === suma - final.descuento;
  });
});
