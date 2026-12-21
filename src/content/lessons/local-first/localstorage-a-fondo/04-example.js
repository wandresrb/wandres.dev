// Medir lo que ocupa de verdad una entrada, en unidades de codigo UTF-16
function costeUtf16(clave, valor) {
  return (clave.length + valor.length) * 2; // dos bytes por unidad de codigo
}

// El impuesto acumulado de un objeto tipico
const perfil = { identificador: "a7f3", nombreCompleto: "Ada Lovelace" };
const serializado = JSON.stringify(perfil);
serializado.length;              // el envoltorio de JSON ya esta dentro
costeUtf16("perfil", serializado); // y todo se paga a dos bytes por unidad
