export function registrar(definicion) {
  if (!('registerProperty' in CSS)) return false;
  try {
    CSS.registerProperty(definicion);
    return true;
  } catch (error) {
    // Ya estaba registrada: para nuestros efectos, exito.
    if (error.name === 'InvalidModificationError') return true;
    // Sintaxis o valor inicial mal escritos: eso si es un fallo nuestro.
    throw error;
  }
}
