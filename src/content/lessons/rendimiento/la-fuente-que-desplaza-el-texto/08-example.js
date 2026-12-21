const bloques = [...document.querySelectorAll('main, article, .tarjeta, h1, h2')];
const antes = bloques.map((b) => b.getBoundingClientRect().height);

await document.fonts.ready;                 // se resuelve cuando el intercambio ha terminado

bloques.forEach((b, i) => {
  const delta = b.getBoundingClientRect().height - antes[i];
  if (Math.abs(delta) > 0.5) {
    console.log(b.tagName, b.className.slice(0, 24), `${delta > 0 ? '+' : ''}${delta.toFixed(1)} px`);
  }
});
