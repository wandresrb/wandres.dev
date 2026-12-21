// el nucleo de cualquier virtualizador
const alturaFila = 32
const primera = Math.floor(desplazamiento / alturaFila)
const cuantas = Math.ceil(alturaVisible / alturaFila) + margen
const visibles = orden.slice(primera, primera + cuantas)
// el contenedor declara la altura total para que la barra sea correcta
const alturaTotal = orden.length * alturaFila
