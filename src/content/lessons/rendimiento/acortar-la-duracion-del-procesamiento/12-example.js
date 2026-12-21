// React: flushSync fuerza la aplicacion sincrona de este cambio
import { flushSync } from 'react-dom';

async function alFiltrar(valor) {
flushSync(() => setEstado('filtrando'));   // llega al DOM ya
await ceder();                              // el navegador pinta el indicador
const resultado = filtrarYOrdenar(datos, valor);
setEstado('listo');
setResultado(resultado);
}
