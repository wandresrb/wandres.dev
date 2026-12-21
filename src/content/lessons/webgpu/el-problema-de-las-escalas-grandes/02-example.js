const f = Math.fround;

// Multiplicacion matriz por vector con aritmetica f32 en cada paso,
// como la haria la GPU. Matrices en orden de columnas.
function transformar(m, v) {
  const o = [0, 0, 0, 0];
  for (let r = 0; r < 4; r++) {
    let s = 0;
    for (let k = 0; k < 4; k++) s = f(s + f(m[k * 4 + r] * v[k]));
    o[r] = s;
  }
  return o;
}

const ojo = 500000, objeto = 500000.05;
const local = [0.01, 0, 0, 1].map(f);

// A) Modelo y vista suben por separado: la resta la hace la GPU en f32.
const modelo = [1,0,0,0, 0,1,0,0, 0,0,1,0, objeto, 0, 0, 1].map(f);
const vista  = [1,0,0,0, 0,1,0,0, 0,0,1,0, -ojo,   0, 0, 1].map(f);
transformar(vista, transformar(modelo, local))[0];   // 0.0625

// B) modeloVista relativo: la resta se hace en f64 antes de tocar f32.
const mvRel = [1,0,0,0, 0,1,0,0, 0,0,1,0, objeto - ojo, 0, 0, 1].map(f);
transformar(mvRel, local)[0];                        // 0.06000000238418579

// Referencia exacta en doble precision:  0.05999999998835847
// Error de A: 2,500e-3 m      Error de B: 2,396e-9 m
