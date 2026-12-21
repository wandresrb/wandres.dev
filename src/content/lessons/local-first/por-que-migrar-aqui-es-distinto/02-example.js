// El servidor: la migracion tiene principio, final y un unico esquema despues
const servidor = { inicio: "02:00", fin: "02:40", esquemas_al_terminar: 1 };

// El cliente: no hay final, hay una curva de adopcion con cola larga
const adopcion = { dia7: 0.62, dia30: 0.91, dia180: 0.985, dia365: 0.993 };

// La cola no llega a uno nunca, asi que ninguna propiedad de correccion
// de tu sistema puede depender de que llegue
const quedan = (p, base) => Math.round(base * (1 - p));
quedan(adopcion.dia365, 400_000); // unos 2800 dispositivos doce meses despues
