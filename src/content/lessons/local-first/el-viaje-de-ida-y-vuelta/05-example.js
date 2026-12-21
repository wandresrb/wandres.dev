// Cascada: cada await encadena un viaje completo mas
const sesion = await pedirSesion();               // viaje 1
const perfil = await pedirPerfil(sesion.userId);  // viaje 2
const items  = await pedirItems(perfil.listaId);  // viaje 3

// Paralelo: los viajes independientes comparten el mismo intervalo
const [a, b] = await Promise.all([pedirA(), pedirB()]);
