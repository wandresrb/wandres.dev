// La prediccion no tenia estos campos; solo el servidor los conoce
const prediccion = { id: "temporal", texto };
const real = {
  id: "a1b2c3",                     // id definitivo de la base de datos
  texto,
  creadoEn: "2026-07-26T10:00:00Z", // marca de tiempo del servidor
  autor: "yo",                      // resuelto desde la sesion
};
// Reconciliar es quedarse con `real`, jamas con una mezcla de ambos.
