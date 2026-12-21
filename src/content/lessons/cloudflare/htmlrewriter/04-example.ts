class ReescribirEnlaces {
  element(el: Element) {
    const href = el.getAttribute("href");
    if (href?.startsWith("http://")) {
      // fuerza https en cada enlace que pasa
      el.setAttribute("href", href.replace("http://", "https://"));
    }
  }
}
