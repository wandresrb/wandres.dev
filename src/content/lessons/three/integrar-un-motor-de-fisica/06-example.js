const mundo = new RAPIER.World( { x: 0, y: - 9.81, z: 0 } );

mundo.timestep = 1 / 60;              // paso fijo de simulacion, en segundos
mundo.lengthUnit = 1;                 // cuantas unidades de tu mundo son un metro
mundo.numSolverIterations = 4;        // rigidez de las restricciones
mundo.numInternalPgsIterations = 1;   // estabilidad extra, mas barata
mundo.maxCcdSubsteps = 1;             // deteccion continua de colisiones
