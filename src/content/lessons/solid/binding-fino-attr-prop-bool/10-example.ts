// El web component: sus propiedades ricas NO son atributos.
class MiGrafica extends HTMLElement {
  set puntos(v: { x: number; y: number }[]) { /* redibuja con el array */ }
  set config(v: { suave: boolean }) { /* aplica las opciones */ }
  static observedAttributes = ["tema"];
  attributeChangedCallback(_n: string, _viejo: string | null, valor: string) {
    /* reacciona al string del atributo tema */
  }
}
customElements.define("mi-grafica", MiGrafica);
