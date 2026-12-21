// Un identificador de Logoot: camino de componentes, cada uno con su desempate
const idA = [{ d: 4, sitio: 2, reloj: 11 }];
const idB = [{ d: 4, sitio: 2, reloj: 11 }, { d: 7, sitio: 5, reloj: 3 }];

function comparar(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    if (a[i].d !== b[i].d) return a[i].d - b[i].d;
    if (a[i].sitio !== b[i].sitio) return a[i].sitio - b[i].sitio;
  }
  return a.length - b.length;   // el prefijo precede a su extension
}
