const totales = recursos.reduce((a, r) => ({
  espera: a.espera + r.espera,
  descarga: a.descarga + r.descarga,
  establecimiento: a.establecimiento + r.dns + r.conexion,
}), { espera: 0, descarga: 0, establecimiento: 0 });

console.table(totales);
