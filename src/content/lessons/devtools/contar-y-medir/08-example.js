// La API de rendimiento, con marcas y medidas que ademas aparecen en el perfil
performance.mark('inicio-parseo');
const datos = JSON.parse(texto);
performance.mark('fin-parseo');
performance.measure('parseo', 'inicio-parseo', 'fin-parseo');
console.table(performance.getEntriesByName('parseo').map(m => ({ nombre: m.name, ms: m.duration.toFixed(2) })));
