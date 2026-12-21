// Recorrido de la cadena: cuatro invariantes, cero llamadas de red
async function validar(cadena, invocacion, ahora) {
  for (let i = 0; i < cadena.length; i++) {
    const paso = cadena[i];
    const clave = resolverLocal(paso.iss);                  // decodificacion, no consulta
    if (!(await verificarFirma(clave, paso))) return false;

    const previo = cadena[i + 1];
    if (previo && previo.aud !== paso.iss) return false;    // el enlace es el unico admisible
    if (previo && previo.sub !== paso.sub) return false;

    if (!pruebaComando(paso.cmd, invocacion.cmd)) return false;
    if (paso.nbf && ahora + MARGEN < paso.nbf) return false;
    if (paso.exp !== null && ahora - MARGEN > paso.exp) return false;
  }
  const raiz = cadena[cadena.length - 1];
  return raiz.iss === raiz.sub;                             // la cadena cierra sobre si misma
}
