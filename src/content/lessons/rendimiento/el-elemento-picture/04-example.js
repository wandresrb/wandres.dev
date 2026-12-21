// Que fuente se llevo el gato al agua, y en que formato.
document.querySelectorAll('picture img').forEach((img) => {
  const listo = () => console.log(
    img.currentSrc.split('/').pop(),
    '|', img.naturalWidth + 'x' + img.naturalHeight,
  );
  img.complete ? listo() : img.addEventListener('load', listo, { once: true });
});
