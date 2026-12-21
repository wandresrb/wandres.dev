export default {
  async fetch(request: Request): Promise<Response> {
    const original = await fetch("https://ejemplo.com");
    return new HTMLRewriter()
      .on("a[href]", new ReescribirEnlaces())
      .transform(original);
  },
};
