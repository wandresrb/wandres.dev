envField.string({ context: 'client', access: 'public' }); // llega al navegador, inlineada
envField.string({ context: 'server', access: 'public' }); // solo servidor, conocida en build
envField.string({ context: 'server', access: 'secret' }); // solo servidor, leida en runtime
