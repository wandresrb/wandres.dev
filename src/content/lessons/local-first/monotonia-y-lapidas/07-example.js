// La vista mengua mientras el estado interno crece: no hay contradiccion
let s = vacio();
s = anadir(s, "tarea1");
s = anadir(s, "tarea2");
ver(s).size;                       // 2 elementos visibles

s = borrar(s, "tarea2");
ver(s).size;                       // 1 elemento visible
s.anadidos.size + s.borrados.size; // 3 hechos almacenados: el estado ha subido

// Y ahora lo importante: mezclar con una replica que no vio el borrado
join(s, { anadidos: new Set(["tarea1", "tarea2"]), borrados: new Set() });
// La vista sigue teniendo 1 elemento: la lapida ha sobrevivido a la mezcla
