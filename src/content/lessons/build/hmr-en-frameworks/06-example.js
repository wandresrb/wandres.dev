// un store que se parchea en caliente en vez de recrearse
export const useCarrito = defineStore("carrito", { /* estado y acciones */ });

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useCarrito, import.meta.hot));
}
