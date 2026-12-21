// Registro ingenuo: el valor y nada mas
const crear = (valor) => ({ valor });
const asignar = (reg, nuevo) => ({ valor: nuevo });

// La fusion no tiene ninguna informacion con la que decidir
const fusionar = (a, b) => a; // cualquier eleccion aqui es arbitraria

const ana = asignar(crear("borrador"), "Informe Q1");
const luis = asignar(crear("borrador"), "Informe primer trimestre");

fusionar(ana, luis).valor; // -> Informe Q1
fusionar(luis, ana).valor; // -> Informe primer trimestre
