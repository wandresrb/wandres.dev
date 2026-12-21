constructor(private state: DurableObjectState, private env: Env) {
  // ninguna peticion se atiende hasta que el estado esta cargado
  this.state.blockConcurrencyWhile(async () => {
    this.saldo = (await this.state.storage.get<number>("saldo")) ?? 0;
  });
}
