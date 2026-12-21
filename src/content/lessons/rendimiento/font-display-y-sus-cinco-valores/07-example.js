addEventListener('load', async () => {
await document.fonts.ready;
const usada = document.fonts.check('16px "Cuerpo"');
navigator.sendBeacon('/rum-fuentes', JSON.stringify({
    acierto: usada,
    conexion: navigator.connection?.effectiveType ?? 'desconocida',
    repetida: performance.getEntriesByType('navigation')[0]?.type === 'reload',
}));
});
