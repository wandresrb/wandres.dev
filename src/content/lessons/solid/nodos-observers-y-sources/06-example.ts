function readSignal(this: SignalState<any>) {
  if (Listener) {
    // indice que ocupara Listener dentro de MIS observers
    const slot = this.observers ? this.observers.length : 0;
    // 1) yo, el signal, paso a ser una source del Listener
    (Listener.sources ??= []).push(this);
    (Listener.sourceSlots ??= []).push(slot);
    // 2) el Listener pasa a ser un observer mio
    (this.observers ??= []).push(Listener);
    (this.observerSlots ??= []).push(Listener.sources.length - 1);
  }
  return this.value;
}
