// Cuanto pesa lo que cruza la frontera en esta pagina.
const enLinea = Array.from(document.querySelectorAll('script:not([src])'))
  .reduce((n, s) => n + new Blob([s.textContent]).size, 0);
const documento = new Blob([document.documentElement.outerHTML]).size;
console.log(
  'datos serializados', (enLinea / 1024).toFixed(1), 'KB',
  '=', ((enLinea / documento) * 100).toFixed(0), '% del documento'
);
