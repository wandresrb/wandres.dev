// Estatico: arquitectura, mobiliario fijo, terreno.
// Recibe su iluminacion del lightmap. No necesita luces analiticas.
paredes.material.lightMap = lightmapTextura;
paredes.material.lightMapIntensity = 1.0;

// Dinamico: personaje, puertas, objetos que el usuario mueve.
// No tiene lightmap. Se ilumina con IBL mas una luz con sombra.
personaje.castShadow = true;
personaje.receiveShadow = true;
