// El calculo exacto de WCAG 2, en 12 lineas
function canal(c) {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function luminancia([r, g, b]) {
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}
function ratio(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
console.log(ratio([255, 255, 255], [0, 0, 0]).toFixed(2));   // 21.00
console.log(ratio([119, 119, 119], [255, 255, 255]).toFixed(2));
