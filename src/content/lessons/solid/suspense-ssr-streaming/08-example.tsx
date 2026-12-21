const { pipe } = renderToStream(() => <App />, {
  nonce: req.nonce,
  onCompleteShell() {
    respuesta.write("<!-- shell listo -->"); // el armazón ya viaja
  },
  onCompleteAll() {
    respuesta.end(); // todos los huecos cosidos; cierra el stream
  },
});
pipe(respuesta);
