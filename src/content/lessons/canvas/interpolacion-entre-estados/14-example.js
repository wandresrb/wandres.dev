const curvas = {
  lineal:   t => t,
  entrada:  t => t * t,                                    // arranca lento
  salida:   t => 1 - (1 - t) * (1 - t),                    // frena al llegar
  suave:    t => t * t * (3 - 2 * t),                      // clasica en ambos extremos
  fuerte:   t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  rebote:   t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
};

const valor = mezclar(desde, hasta, curvas.salida(tr.t));
