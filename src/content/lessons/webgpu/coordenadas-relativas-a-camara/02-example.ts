type Mat4 = number[];
type Vec3 = readonly [number, number, number];

function multiplicar(a: Mat4, b: Mat4): Mat4 {
  const o = new Array<number>(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  }
  return o;
}

/** La vista SIN traslacion: solo la orientacion de la camara. */
function baseDeCamara(ojo: Vec3, objetivo: Vec3, arriba: Vec3): Mat4 {
  let zx = ojo[0] - objetivo[0], zy = ojo[1] - objetivo[1], zz = ojo[2] - objetivo[2];
  let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  let xx = arriba[1] * zz - arriba[2] * zy;
  let xy = arriba[2] * zx - arriba[0] * zz;
  let xz = arriba[0] * zy - arriba[1] * zx;
  l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [ xx, yx, zx, 0,   xy, yy, zy, 0,   xz, yz, zz, 0,   0, 0, 0, 1 ];
}

/**
 * modeloVista con la traslacion relativa calculada en doble precision.
 * El resultado solo contiene numeros del orden de la distancia a la camara.
 */
function modeloVistaRelativo(modelo: Mat4, ojo: Vec3, objetivo: Vec3, arriba: Vec3): Mat4 {
  const relativo = modelo.slice();
  relativo[12] = modelo[12] - ojo[0];   // <- la resta critica, en f64
  relativo[13] = modelo[13] - ojo[1];
  relativo[14] = modelo[14] - ojo[2];
  return multiplicar(baseDeCamara(ojo, objetivo, arriba), relativo);
}

/** Proyeccion en perspectiva con z de recorte en el rango 0 a 1, la de WebGPU. */
function perspectiva(fovY: number, aspecto: number, cerca: number, lejos: number): Mat4 {
  const f = 1 / Math.tan(fovY / 2);
  const nf = 1 / (cerca - lejos);
  return [ f / aspecto, 0, 0, 0,
           0, f, 0, 0,
           0, 0, lejos * nf, -1,
           0, 0, lejos * cerca * nf, 0 ];
}
