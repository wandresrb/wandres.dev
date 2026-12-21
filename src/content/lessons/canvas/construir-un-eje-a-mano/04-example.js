function formateador(dominio, unidad = '') {
  const max = Math.max(...dominio.map(Math.abs));
  const paso = Math.abs(dominio[1] - dominio[0]);

  // Decimales necesarios para distinguir dos marcas consecutivas
  const dec = Math.max(0, Math.min(3, -Math.floor(Math.log10(paso)) + 1));

  if (max >= 1e9) return v => `${(v / 1e9).toFixed(dec)} mM${unidad}`;
  if (max >= 1e6) return v => `${(v / 1e6).toFixed(dec)} M${unidad}`;
  if (max >= 1e3) return v => `${(v / 1e3).toFixed(dec)} k${unidad}`;

  const nf = new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: dec, maximumFractionDigits: dec,
  });
  return v => nf.format(v) + unidad;
}
