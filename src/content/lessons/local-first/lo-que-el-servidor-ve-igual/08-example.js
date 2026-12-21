// Tandas a intervalo fijo: el reloj del envio deja de ser el reloj del usuario
setInterval(() => {
  const tanda = cola.splice(0, cola.length);
  enviar(rellenar(cifrar(clave, serializar(tanda))));   // se envia siempre, aunque vaya vacia
}, INTERVALO);
