// Las funciones de codificacion, que usan los proveedores por dentro
const buf = awarenessProtocol.encodeAwarenessUpdate(awareness, [awareness.clientID]);
awarenessProtocol.applyAwarenessUpdate(otroAwareness, buf, "remoto");
awarenessProtocol.removeAwarenessStates(awareness, [123, 456], "desconexion");
awarenessProtocol.modifyAwarenessUpdate(buf, (estado) => sanear(estado));
