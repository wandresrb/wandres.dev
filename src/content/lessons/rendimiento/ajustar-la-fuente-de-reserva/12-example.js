async function verificarResiduo() {
const bloques = [...document.querySelectorAll('main, article, h1, h2, .tarjeta, nav')];
const antes = bloques.map((b) => b.getBoundingClientRect().height);
await document.fonts.ready;
const filas = bloques
    .map((b, i) => ({
      elemento: b.tagName + '.' + b.className.slice(0, 20),
      delta: +(b.getBoundingClientRect().height - antes[i]).toFixed(1),
    }))
    .filter((f) => Math.abs(f.delta) > 0.5)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
console.table(filas);
console.log('residuo total', filas.reduce((s, f) => s + Math.abs(f.delta), 0).toFixed(1), 'px');
}
