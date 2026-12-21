efecto(() => {
  setTimeout(() => {
    alLimpiar(() => console.log('esto no se registra en ningun sitio util'));
  }, 100);
});
