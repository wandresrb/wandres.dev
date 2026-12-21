const bytes = Array.from(
  document.querySelectorAll('script:not([src])')
).reduce((suma, s) => suma + new Blob([s.textContent]).size, 0);

console.log(
  'estado en linea:', (bytes / 1024).toFixed(1), 'KB',
  '| documento:', (new Blob([document.documentElement.outerHTML]).size / 1024).toFixed(1), 'KB'
);
