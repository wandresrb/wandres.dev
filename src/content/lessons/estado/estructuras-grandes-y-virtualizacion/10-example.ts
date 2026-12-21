// altura variable: suma acumulada para localizar el indice sin recorrer todo
const alturas = new Float64Array(orden.length)   // medida real por fila
const prefijos = new Float64Array(orden.length + 1)
for (let i = 0; i < alturas.length; i++) prefijos[i + 1] = prefijos[i] + alturas[i]
// busqueda binaria sobre prefijos para hallar la primera fila visible
