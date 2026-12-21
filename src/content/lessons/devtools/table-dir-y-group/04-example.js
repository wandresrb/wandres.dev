// Los nodos mas anidados de la pagina, con su profundidad
console.table(
  [...document.querySelectorAll('*')]
    .map(el => {
      let d = 0;
      for (let n = el; n.parentElement; n = n.parentElement) d++;
      return { etiqueta: el.tagName.toLowerCase(), clase: String(el.className).slice(0, 30), profundidad: d };
    })
    .sort((a, b) => b.profundidad - a.profundidad)
    .slice(0, 15)
);
