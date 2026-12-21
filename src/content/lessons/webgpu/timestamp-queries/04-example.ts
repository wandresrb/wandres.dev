const CONSULTAS = 2;                      // una al entrar, otra al salir
const querySet = device.createQuerySet({
  label: "reloj del pass principal",
  type: "timestamp",
  count: CONSULTAS,
});
