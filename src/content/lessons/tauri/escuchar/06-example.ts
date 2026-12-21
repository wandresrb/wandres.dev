// el patrón que cierra la carrera
const unlisten = await listen('sincronizacion-estado', (e) => pintar(e.payload));
pintar(await commands.estadoSincronizacion());   // y ahora el estado de partida
