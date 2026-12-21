// una isla de Vue, en otro archivo y con otro runtime, ve exactamente lo mismo
import { useStore } from '@nanostores/vue'
import { articulos, anadir } from '../stores/carrito'

export default {
  setup() {
    const lista = useStore(articulos)
    return { lista, anadir }
  },
}
