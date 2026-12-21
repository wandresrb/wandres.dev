// NO ESCRIBAS ESTO. Cuelga el dispositivo.
if (li == 0u) {
  loop {
    if (atomicLoad(&senal.listo) == 1u) { break; }
  }
}
workgroupBarrier();
