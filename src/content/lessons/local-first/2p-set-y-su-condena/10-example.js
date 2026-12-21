// La baja no apunta a un hecho, apunta a un valor: alcanza a todo el futuro
const bajas = new Set(["urgente"]);

const alta1 = { elemento: "urgente", cuando: "lunes" };
const alta2 = { elemento: "urgente", cuando: "viernes" };

bajas.has(alta1.elemento);   // true
bajas.has(alta2.elemento);   // true: la del viernes muere por algo del lunes
