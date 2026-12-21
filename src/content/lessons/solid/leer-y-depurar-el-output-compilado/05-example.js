// output: el span recibe un dato plano, no un accessor -> congelado
const nombre = props.nombre;              // el getter se leyo aqui, una vez
_$insert(_el$, nombre);                    // sin funcion: nunca se relee
