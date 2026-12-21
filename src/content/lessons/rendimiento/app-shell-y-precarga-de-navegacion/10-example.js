// Enviar la version en cache que tiene el cliente para que el servidor
// pueda responder solo con lo que ha cambiado.
await self.registration.navigationPreload.setHeaderValue('v14');
