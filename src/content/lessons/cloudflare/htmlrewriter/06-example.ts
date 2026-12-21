class InyectarEnHead {
  element(el: Element) {
    el.append(`<link rel="preconnect" href="https://cdn.example.com">`, {
      html: true,
    });
  }
}

// componer varios handlers en una sola pasada de streaming
new HTMLRewriter()
  .on("head", new InyectarEnHead())
  .on("a[href]", new ReescribirEnlaces())
  .transform(original);
