class ExtraerTitulo {
  private buffer = "";
  text(trozo: Text) {
    this.buffer += trozo.text;         // llega en varios trozos
    if (trozo.lastInTextNode) {
      console.log("titulo completo:", this.buffer);
      this.buffer = "";
    }
  }
}

// el handler text se registra igual que element, por selector
new HTMLRewriter().on("title", new ExtraerTitulo()).transform(original);
