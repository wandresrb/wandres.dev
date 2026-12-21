const N = 100000;
const TAM = 64;
pase.dispatchWorkgroups(Math.ceil(N / TAM));  // 1563 grupos, 100032 invocaciones
