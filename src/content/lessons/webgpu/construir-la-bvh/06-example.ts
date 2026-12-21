const BINS = 12;
const COSTE_RECORRIDO = 0.125;   // Ct, con Ci = 1
const MAX_PRIMS_HOJA  = 8;

interface Caja { min: number[]; max: number[] }

const cajaVacia = (): Caja => ({
  min: [Infinity, Infinity, Infinity],
  max: [-Infinity, -Infinity, -Infinity],
});

function unirCaja(a: Caja, b: Caja): void {
  for (let k = 0; k < 3; k++) {
    if (b.min[k] < a.min[k]) a.min[k] = b.min[k];
    if (b.max[k] > a.max[k]) a.max[k] = b.max[k];
  }
}

function area(c: Caja): number {
  const dx = c.max[0] - c.min[0];
  const dy = c.max[1] - c.min[1];
  const dz = c.max[2] - c.min[2];
  if (dx < 0 || dy < 0 || dz < 0) return 0;          // caja vacia
  return 2 * (dx * dy + dy * dz + dz * dx);
}

interface NodoTmp {
  caja: Caja;
  primero: number;
  cuenta: number;              // 0 => nodo interno
  izq: NodoTmp | null;
  der: NodoTmp | null;
}

function construir(
  cajas: Caja[], centroides: Float32Array, orden: Uint32Array,
  ini: number, fin: number,
): NodoTmp {
  const caja = cajaVacia();
  const cc   = cajaVacia();                          // caja de los centroides
  for (let i = ini; i < fin; i++) {
    const p = orden[i];
    unirCaja(caja, cajas[p]);
    for (let k = 0; k < 3; k++) {
      const c = centroides[p * 3 + k];
      if (c < cc.min[k]) cc.min[k] = c;
      if (c > cc.max[k]) cc.max[k] = c;
    }
  }

  const n = fin - ini;
  const hoja = (): NodoTmp => ({ caja, primero: ini, cuenta: n, izq: null, der: null });
  if (n <= 1) return hoja();

  const ext = [cc.max[0] - cc.min[0], cc.max[1] - cc.min[1], cc.max[2] - cc.min[2]];
  const eje = ext[0] > ext[1] ? (ext[0] > ext[2] ? 0 : 2) : (ext[1] > ext[2] ? 1 : 2);
  if (ext[eje] <= 0) return hoja();                  // todos los centroides coinciden

  const escala = BINS / ext[eje];
  const cuentaBin = new Int32Array(BINS);
  const cajaBin: Caja[] = Array.from({ length: BINS }, cajaVacia);
  const cubeta = (p: number) =>
    Math.min(BINS - 1, ((centroides[p * 3 + eje] - cc.min[eje]) * escala) | 0);

  for (let i = ini; i < fin; i++) {
    const p = orden[i];
    const b = cubeta(p);
    cuentaBin[b]++;
    unirCaja(cajaBin[b], cajas[p]);
  }

  // Dos barridos: area y conteo acumulados por la izquierda y por la derecha.
  const aIzq = new Float64Array(BINS - 1), nIzq = new Int32Array(BINS - 1);
  const aDer = new Float64Array(BINS - 1), nDer = new Int32Array(BINS - 1);

  let acu = cajaVacia(), cnt = 0;
  for (let b = 0; b < BINS - 1; b++) {
    unirCaja(acu, cajaBin[b]); cnt += cuentaBin[b];
    aIzq[b] = area(acu); nIzq[b] = cnt;
  }
  acu = cajaVacia(); cnt = 0;
  for (let b = BINS - 1; b > 0; b--) {
    unirCaja(acu, cajaBin[b]); cnt += cuentaBin[b];
    aDer[b - 1] = area(acu); nDer[b - 1] = cnt;
  }

  const invA = 1 / area(caja);
  let mejor = n <= MAX_PRIMS_HOJA ? n : Infinity;    // coste de dejarlo como hoja
  let corte = -1;
  for (let b = 0; b < BINS - 1; b++) {
    if (nIzq[b] === 0 || nDer[b] === 0) continue;
    const coste = COSTE_RECORRIDO + invA * (aIzq[b] * nIzq[b] + aDer[b] * nDer[b]);
    if (coste < mejor) { mejor = coste; corte = b; }
  }
  if (corte < 0) return hoja();

  // Particion in situ del array de indices, estilo Hoare.
  let i = ini, j = fin - 1;
  while (i <= j) {
    const p = orden[i];
    if (cubeta(p) <= corte) { i++; }
    else { orden[i] = orden[j]; orden[j] = p; j--; }
  }
  if (i === ini || i === fin) return hoja();

  return {
    caja, primero: 0, cuenta: 0,
    izq: construir(cajas, centroides, orden, ini, i),
    der: construir(cajas, centroides, orden, i, fin),
  };
}
