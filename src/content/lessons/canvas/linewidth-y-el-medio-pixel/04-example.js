function alinear(coordenada, grosor) {
  return grosor % 2 === 1
    ? Math.round(coordenada) + 0.5    // impar: centro de pixel
    : Math.round(coordenada);         // par: borde de pixel
}
