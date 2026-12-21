// Genera tres siluetas reconocibles en el grafico de llamas
(() => {
  const quemar = ms => { const t = performance.now(); while (performance.now() - t < ms); };

  // 1. La torre: cadena de delegacion que acaba en una hoja cara
  const nivel4 = () => quemar(120);
  const nivel3 = () => nivel4();
  const nivel2 = () => nivel3();
  const nivel1 = () => nivel2();

  // 2. La meseta: una sola funcion que hace todo el trabajo
  const meseta = () => {
    let x = 0;
    for (let i = 0; i < 8e6; i++) x += Math.sqrt(i) % 7;
    return x;
  };

  // 3. El peine: una operacion barata repetida muchas veces
  const dienteDelPeine = i => { const t = performance.now(); while (performance.now() - t < 0.4) {} return i; };
  const peine = () => { for (let i = 0; i < 300; i++) dienteDelPeine(i); };

  console.time('torre');  nivel1();  console.timeEnd('torre');
  console.time('meseta'); meseta();  console.timeEnd('meseta');
  console.time('peine');  peine();   console.timeEnd('peine');
})();
