window.addEventListener('pageshow', e => { if (e.persisted) arrancar(); });
window.addEventListener('pagehide', () => parar());
