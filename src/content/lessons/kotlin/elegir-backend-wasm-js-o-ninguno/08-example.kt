// La interoperabilidad aqui no cuesta nada porque no hay traduccion:
// un objeto Kotlin ya es un objeto JavaScript
external fun observar(nodo: dynamic, opciones: dynamic): dynamic

fun montar(raiz: dynamic) {
    observar(raiz, js("({ childList: true, subtree: true })"))
}
