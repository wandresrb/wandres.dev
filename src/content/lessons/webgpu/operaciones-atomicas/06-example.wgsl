fn sacarLibre() -> i32 {
  let antes = atomicSub(&cont.libres, 1u);
  if (antes == 0u) {
    atomicAdd(&cont.libres, 1u);   // deshacer: no habia
    return -1;
  }
  return i32(antes - 1u);
}
