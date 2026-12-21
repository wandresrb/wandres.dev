// Dos historias opuestas, un unico valor: son literalmente el mismo dato
const nuncaTuvo  = new Set([]);   // en esta replica jamas se anadio x
const tuvoYQuito = new Set([]);   // aqui se anadio x y despues se quito

const remota = new Set(["x"]);    // una replica que sigue teniendo x

const r1 = new Set([...nuncaTuvo,  ...remota]);   // contiene x: correcto
const r2 = new Set([...tuvoYQuito, ...remota]);   // contiene x: incorrecto

nuncaTuvo.size === tuvoYQuito.size;               // true: ninguna mezcla puede separarlas
