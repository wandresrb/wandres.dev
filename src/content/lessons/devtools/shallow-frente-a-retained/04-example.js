// Demostracion de la retencion por vista de cadena y como romperla
(() => {
  const original = 'contenido enorme '.repeat(200000); // varios MB
  const vista = original.slice(0, 20);                  // 20 caracteres
  const copiaReal = (original.slice(0, 20) + ' ').trim(); // fuerza materializacion

  window.__vista = vista;       // retiene la cadena original entera
  window.__copia = copiaReal;   // retiene solo 20 caracteres

  console.log('Toma un snapshot y compara el tamano retenido de __vista y __copia.');
  console.log('Las dos cadenas valen lo mismo:', vista === copiaReal.slice(0, 20));
})();
