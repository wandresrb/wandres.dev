const caja = document.querySelector('.caja');
caja.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, fill: 'both' });

setTimeout(() => {
  console.log(caja.style.opacity);                        // "" (cadena vacia)
  console.log(getComputedStyle(caja).opacity);            // "0.5" aprox
}, 500);
