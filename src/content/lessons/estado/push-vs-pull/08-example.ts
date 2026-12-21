precio.set(12); // push barato: marca a total como sucio, NO lo recalcula aún

total(); // pull perezoso: ve la marca, recalcula una vez y queda limpio
total(); // ya está limpio: devuelve el valor cacheado, sin recalcular
