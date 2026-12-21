// Simular respuestas de API sin tocar el codigo ni levantar un servidor
await cliente.enviar('Fetch.enable', {
  patterns: [{ urlPattern: '*/api/*', requestStage: 'Request' }]
});

cliente.al('Fetch.requestPaused', async ({ requestId, request }) => {
  if (request.url.includes('/api/usuarios')) {
    const cuerpo = JSON.stringify([{ id: 1, nombre: 'Prueba' }]);
    await cliente.enviar('Fetch.fulfillRequest', {
      requestId,
      responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'application/json' }],
      body: Buffer.from(cuerpo).toString('base64')
    });
    return;
  }
  if (request.url.includes('/api/lento')) {
    await new Promise(r => setTimeout(r, 5000));   // simular latencia extrema
  }
  await cliente.enviar('Fetch.continueRequest', { requestId });
});
