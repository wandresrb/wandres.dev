@group(0) @binding(1) var<storage, read_write> claves: array<u32>;
@group(0) @binding(2) var<storage, read_write> cargas: array<u32>;

  // ... dentro del comparador:
  if ((a > b) == creciente) {
    claves[i] = b;          claves[l] = a;
    let ca = cargas[i];     let cb = cargas[l];
    cargas[i] = cb;         cargas[l] = ca;
  }
