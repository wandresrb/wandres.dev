const caro = createMemo(() => ordenar(items())); // o: const caro = () => ordenar(items())

// Un lector: memo y función empatan (más el coste del nodo)
createEffect(() => usar(caro()));
// Cinco lectores en el mismo tick: el memo ordena 1 vez; la función, 5
