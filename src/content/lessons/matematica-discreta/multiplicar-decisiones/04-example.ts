for (const region of regiones)      // 4
  for (const plan of planes)        // 3
    for (const idioma of idiomas)   // 7
      comprobar(region, plan, idioma)  // 84 llamadas, siempre
