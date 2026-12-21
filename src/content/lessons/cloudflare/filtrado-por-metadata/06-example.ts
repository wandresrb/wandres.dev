// pertenencia a un conjunto y rango cerrado sobre un numero
const filtro = {
  categoria: { $in: ["guias", "referencia"] },
  publicado_en: { $gte: 1764547200, $lt: 1767225600 },
  borrador: false,
};
