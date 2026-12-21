function alFrente(el) {
  el.parentNode.appendChild(el); // lo mueve, no lo duplica
}
punto.addEventListener('pointerenter', () => alFrente(punto));
