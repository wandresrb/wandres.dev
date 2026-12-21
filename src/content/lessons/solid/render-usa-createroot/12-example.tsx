const cerrarApp = render(() => <App />, document.getElementById("root")!);
const cerrarChat = render(() => <Widget />, document.getElementById("chat")!);

// Se apagan por separado; no comparten owner ni ciclo de vida.
cerrarChat(); // el widget desaparece; la app sigue intacta
