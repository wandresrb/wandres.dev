char respuesta[64];
size_t pedido = leer_longitud_del_cliente();   // controlado por el atacante
memcpy(respuesta, buffer_interno, pedido);      // pedido puede exceder lo valido
enviar(respuesta, pedido);                       // se filtra memoria contigua
