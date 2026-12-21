// En serie, la disponibilidad se multiplica: cada eslabon resta
const enSerie = eslabones.reduce((acc, e) => acc * e.disponibilidad, 1);

// El eslabon que casi nadie instrumenta es el primero
const enlaceDelUsuario = 'tren, tunel, avion, itinerancia, wifi de hotel';
