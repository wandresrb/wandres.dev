// aceptable: hecho con interesados desconocidos y sin invariante en juego
publicar({ tipo: "pedido-confirmado", id })   // analitica, notificaciones

// inaceptable: la coherencia del sistema depende de que alguien escuche
publicar({ tipo: "descontar-stock", sku })    // si nadie reacciona, invariante rota
