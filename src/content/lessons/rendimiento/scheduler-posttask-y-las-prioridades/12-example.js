addEventListener('visibilitychange', () => {
if (document.visibilityState === 'hidden') {
    navigator.sendBeacon('/telemetria', JSON.stringify(acumulado));
}
});
