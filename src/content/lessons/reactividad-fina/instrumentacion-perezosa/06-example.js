const estado = reactivo({ visible: { a: 1 }, oculto: cargarDiezMilNodos() });

efecto(() => usar(estado.visible.a));
// proxies creados: el de la raiz y el de visible. Dos.
// El subarbol de oculto no se ha tocado: cero proxies, cero fuentes.
