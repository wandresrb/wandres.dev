const conLapida = { altas: new Set(["A:1"]), muertas: new Set(["A:1"]) };
const podado    = { altas: new Set(["A:1"]), muertas: new Set() };

const rezagada  = { altas: new Set(["A:1"]), muertas: new Set() };

const unir = (x, y) => ({
  altas: new Set([...x.altas, ...y.altas]),
  muertas: new Set([...x.muertas, ...y.muertas]),
});

unir(conLapida, rezagada).muertas.has("A:1");   // true: sigue muerta
unir(podado, rezagada).muertas.has("A:1");      // false: ha resucitado
