// un singleton con efecto, aislado tras un limite que se limpia
let socket = crearSocket();

if (import.meta.hot) {
  import.meta.hot.accept();
  import.meta.hot.dispose(() => socket.close());
}
