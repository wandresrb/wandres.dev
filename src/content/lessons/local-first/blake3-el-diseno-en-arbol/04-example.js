// La forma del algoritmo, con las tres decisiones que lo definen
function blake3(entrada) {
  const trozos = partirEn(entrada, 1024);           // independientes entre si
  let nivel = trozos.map((t, i) => cvDeTrozo(t, i)); // el indice entra en la mezcla
  while (nivel.length > 1) {
    const siguiente = [];
    for (let i = 0; i < nivel.length; i += 2) {
      siguiente.push(cvDePadre(nivel[i], nivel[i + 1])); // bandera PARENT
    }
    nivel = siguiente;
  }
  return salidaRaiz(nivel[0]);                       // bandera ROOT
}
