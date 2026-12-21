// El nodo real de una implementacion seria: un tramo, no un caracter
const tramo = {
  sello: { contador: 87, replica: "r3" },   // sello del primer elemento del tramo
  longitud: 14,                              // los siguientes son 88, 89, 90 ...
  padre: { contador: 42, replica: "r1" },
  valor: "hola que tal am",
  borrados: [[3, 5]]                         // rangos relativos, no marcas por elemento
};

// Insertar dentro de un tramo lo parte en dos y engancha el nuevo al primero
function partir(tramo, desplazamiento) {
  const cola = {
    sello: { contador: tramo.sello.contador + desplazamiento, replica: tramo.sello.replica },
    longitud: tramo.longitud - desplazamiento,
    padre: { contador: tramo.sello.contador + desplazamiento - 1, replica: tramo.sello.replica },
    valor: tramo.valor.slice(desplazamiento)
  };
  tramo.longitud = desplazamiento;
  tramo.valor = tramo.valor.slice(0, desplazamiento);
  return [tramo, cola];
}
