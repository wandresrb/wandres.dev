function readSignal(this: SignalState<any>) {
  if (Listener) {                    // <- la unica pregunta que importa
    // ... teje la arista bidireccional entre this y Listener ...
  }
  return this.value;
}
