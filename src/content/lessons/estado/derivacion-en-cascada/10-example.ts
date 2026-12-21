// Batching: varias escrituras se agrupan en una sola propagacion coherente
batch(() => {
  primero.set(10);
  segundo.set(20);
}); // un memo que depende de ambos se recalcula una vez, no dos veces
