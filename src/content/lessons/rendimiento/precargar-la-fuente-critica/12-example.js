const t = performance.now();
document.fonts.ready.then(() => console.log('fuentes listas a', Math.round(performance.now() - t + t), 'ms'));
