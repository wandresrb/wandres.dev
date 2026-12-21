use smallvec::SmallVec;

// Hasta 4 elementos viven en la pila; a partir de ahi, se derrama al heap.
let mut hijos: SmallVec<[u32; 4]> = SmallVec::new();
hijos.push(1);
hijos.push(2);                 // sin tocar el heap todavia
