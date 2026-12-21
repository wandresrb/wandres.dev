// El patron de fianza: coordinar una vez, decidir localmente despues.
// El coordinador reparte permiso por adelantado entre replicas.
const presupuesto = await coordinador.reservar({ recurso: 'unidades', cantidad: 50 });

// A partir de aqui la replica decide sola y sin red, pero solo hasta 50.
if (presupuesto.consumir(1)) {
  confirmarVenta();          // decision local, instantanea, correcta
} else {
  await coordinador.pedirMas(); // se acabo la holgura: vuelve la coordinacion
}
// La invariante se respeta porque nadie repartio mas permiso del que habia.
// El precio: hay stock inmovilizado en replicas que quiza no venden nada.
