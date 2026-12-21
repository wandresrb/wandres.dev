const [lista] = createResource(traerLista, { initialValue: [] as Item[] });
lista(); // Item[]  <- con initialValue, ya no hay undefined que estrechar
