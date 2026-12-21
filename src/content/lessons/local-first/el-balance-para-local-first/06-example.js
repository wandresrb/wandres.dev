// La capa de sincronizacion no sabe ni le importa por donde va
const sync = crearSincronizador({ almacen, identidad });

sync.anadirTransporte(relevoPorServidor({ url: "wss://sync.ejemplo.com" }));

// Y esto es aditivo: si falla, si no conecta o si se elimina, nada se rompe.
if (soportaConexionDirecta() && preferenciaUsuario.p2p) {
  sync.anadirTransporte(conexionDirecta({ senalizacion: mismoServidor }));
}
