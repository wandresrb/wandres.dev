// La unica revocacion que cada par puede hacer cumplir por su cuenta
function aceptarOperacion(op, grafoDeAcceso) {
  if (!verificarFirma(op.autor, op.carga, op.firma)) return false;
  const permiso = grafoDeAcceso.vigenteEn(op.autor, op.padres);
  if (!permiso || permiso.revocadoAntesDe(op.padres)) return false;
  return true;              // no hizo falta servidor ni leer el contenido
}
