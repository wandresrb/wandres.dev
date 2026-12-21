// La resolucion es una funcion pura sin efectos ni red
function resolver(did) {
  const [esquema, metodo, id] = did.split(":");
  if (esquema !== "did" || metodo !== "key") throw new Error("metodo no local");
  const bytes = decodificarMultibase(id);      // el prefijo z indica base58btc
  const { codigo, clave } = leerMulticodec(bytes); // el codigo declara el algoritmo
  return { tipo: nombreDeCodigo(codigo), clavePublica: clave };
}

// Verificar una firma nunca sale del dispositivo
const { clavePublica } = resolver(delegacion.iss);
const ok = await verificar(clavePublica, delegacion.firma, delegacion.cuerpo);
