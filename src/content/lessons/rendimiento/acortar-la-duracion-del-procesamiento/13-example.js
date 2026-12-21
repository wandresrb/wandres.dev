// Vue: esperar al siguiente ciclo de actualizacion antes de ceder
import { nextTick } from 'vue';

async function alFiltrar(valor) {
estado.value = 'filtrando';
await nextTick();        // el cambio esta en el DOM
await ceder();           // y ahora se puede pintar
resultado.value = filtrarYOrdenar(datos, valor);
estado.value = 'listo';
}
