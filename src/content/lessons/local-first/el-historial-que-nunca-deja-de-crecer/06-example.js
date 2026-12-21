// Vaciar el documento no lo encoge: lo agranda de golpe
const antes   = { vivos: 120_000, lapidas: 300_000, ops: 420_000 };
const vaciar  = (e) => ({
  vivos: 0,
  lapidas: e.lapidas + e.vivos,     // todo lo vigente pasa a ser residuo
  ops: e.ops + e.vivos,             // y cada retirada es una operacion mas
});

const despues = vaciar(antes);
despues.vivos;                       // cero contenido visible
despues.ops > antes.ops;             // true: el estado ha crecido
