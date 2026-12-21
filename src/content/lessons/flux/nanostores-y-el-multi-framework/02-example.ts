// stores/carrito.ts — un solo modulo, importado por islas de frameworks distintos
import { atom, computed } from 'nanostores'

export const articulos = atom<Articulo[]>([])

// estado derivado: el equivalente de createSelector, memoizado y automatico
export const total = computed(articulos, (lista) =>
  lista.reduce((suma, a) => suma + a.precio * a.cantidad, 0),
)

// la frontera de escritura: funciones exportadas, no set suelto por ahi
export function anadir(articulo: Articulo) {
  articulos.set([...articulos.get(), articulo])
}
