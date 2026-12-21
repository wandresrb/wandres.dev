// El saludo completo cuando no hay divergencia
async function estamosAlDia(remoto) {
  const mia = await raizLocal();
  const suya = await remoto.pedirRaiz();
  return mia === suya;   // dos identificadores, ninguna lectura de datos
}
