const cara = new FontFace('Cuerpo', 'url(/fuentes/cuerpo.woff2)', { weight: '100 900' });

cara.load().then((cargada) => {
  document.fonts.add(cargada);
  document.documentElement.classList.add('fuente-lista');
});
