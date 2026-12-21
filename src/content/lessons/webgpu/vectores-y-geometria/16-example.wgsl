let refractado = refract(-v, n, 1.0 / 1.5);
let hayRefraccion = dot(refractado, refractado) > 0.0;
let direccion = select(reflect(-v, n), refractado, hayRefraccion);
