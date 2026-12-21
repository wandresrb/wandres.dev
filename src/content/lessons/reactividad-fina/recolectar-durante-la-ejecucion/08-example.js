const etiqueta = memo(() => {
  if (contador() === 0) return 'vacio';
  return `${contador()} elementos, el ultimo es el ${contador()}`;
});
