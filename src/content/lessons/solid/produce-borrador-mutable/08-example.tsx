// Una hoja: la ruta gana en concision
setEstado("usuario", "edad", 31);

// Varias hojas con logica: produce gana en legibilidad
setEstado(produce((s) => {
  s.usuario.edad += 1;
  if (s.usuario.edad >= 18) s.usuario.rol = "adulto";
  s.historial.push({ campo: "edad", en: Date.now() });
}));
