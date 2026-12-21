class ProxiarImagenes {
  element(el: Element) {
    const src = el.getAttribute("src");
    if (src) el.setAttribute("src", `/img?u=${encodeURIComponent(src)}`);
  }
}

class QuitarScripts {
  element(el: Element) {
    el.remove();
  }
}
