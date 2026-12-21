// Un componente reutilizable, sin build ni framework: solo la plataforma
class SaludoBox extends HTMLElement {
  connectedCallback() {
    this.innerHTML = "<p>Hola desde un Web Component</p>";
  }
}
customElements.define("saludo-box", SaludoBox);
