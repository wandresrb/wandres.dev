const caja = document.querySelector('.caja');
let ciclos = 0;

caja.addEventListener('animationstart', () => { ciclos = 1; });
caja.addEventListener('animationiteration', () => { ciclos += 1; });
caja.addEventListener('animationend', (e) => {
  console.log(`${e.animationName} completo tras ${ciclos} ciclos en ${e.elapsedTime}s`);
});
