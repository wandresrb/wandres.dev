// El mismo codigo corre en servidor y en cliente:
const [datos] = createResource(cargarDatos);
// - En el servidor: se ejecuta cargarDatos, se espera, y el valor
//   viaja serializado dentro del HTML que se envia al navegador.
// - En el cliente: el resource se rehidrata de ese valor, sin re-pedir.
