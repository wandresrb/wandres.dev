function descargar(cadena, nombre, tipo = 'image/svg+xml;charset=utf-8') {
  const blob = new Blob([cadena], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Liberar en el siguiente turno, no antes de que empiece la descarga
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

descargar(serializarConEstilos(svg, CSS_GRAFICO), 'ventas-2025.svg');
