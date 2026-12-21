function cargarImagen(url) {
  return new Promise((resolver, rechazar) => {
    const img = new Image();
    img.onload = () => resolver(img);
    img.onerror = () => rechazar(new Error('No se pudo cargar ' + url));
    img.src = url;
  });
}

const logo = await cargarImagen('/logo.png');
ctx.drawImage(logo, 20, 20);
