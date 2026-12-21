// Lo que la firma no dice y tu diseno debe decidir
try await inventario.reservar(sku)      // si esto tarda 5 s, que hacemos
try await pagos.cobrar(importe)         // si esto falla, hay que deshacer lo anterior
try await envios.programar(pedido)      // y si nadie responde, quien lo sabe
