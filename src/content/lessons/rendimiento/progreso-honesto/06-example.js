function subirConProgreso(url, archivo, alProgresar) {
  return new Promise((resolver, rechazar) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) alProgresar(e.loaded / e.total);
    });
    xhr.addEventListener('load', () => resolver(xhr.response));
    xhr.addEventListener('error', () => rechazar(new Error('fallo de red')));
    xhr.open('POST', url);
    xhr.send(archivo);
  });
}
