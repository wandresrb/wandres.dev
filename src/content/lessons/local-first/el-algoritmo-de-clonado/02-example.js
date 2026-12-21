const usuario = { nombre: 'Ada' };
const equipo = { lider: usuario, miembros: [usuario] };
equipo.miembros.push(equipo);            // ciclo deliberado

const copia = structuredClone(equipo);

copia.lider === copia.miembros[0];       // true: la identidad se conserva
copia.miembros[1] === copia;             // true: el ciclo tambien
copia.lider === usuario;                 // false: es otro objeto, claro
