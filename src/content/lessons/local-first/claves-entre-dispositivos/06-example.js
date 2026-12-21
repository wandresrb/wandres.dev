// Un miembro que ya esta dentro sella la bienvenida y se desentiende
const bienvenida = await sellarPara(paquete.cifrado, {
  claveDeGrupo: claveActual,
  epoca: estado.epoca,
  raizDelGrafoDeAcceso: raiz
});
depositar(bienvenida);             // opaco para el servidor, esperando al destinatario
