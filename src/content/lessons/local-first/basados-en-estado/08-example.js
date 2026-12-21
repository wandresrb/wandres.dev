// El protocolo entero: mandar todo a alguien, de vez en cuando
setInterval(async () => {
  const vecino = elegirAlAzar(vecinosConocidos);
  try {
    const suyo = await intercambiar(vecino, estado); // puede fallar sin consecuencias
    estado = mezclar(estado, suyo);
  } catch {
    // no hay nada que reintentar de forma especial: el siguiente ciclo lo cubre
  }
}, 5000);
