// En lugar de propiedades definidas dinamicamente en un bucle
for (const n of nombres) Object.defineProperty(api, n, { value: crear(n) });

// Un objeto literal explicito, que el empaquetador entiende
export const api = {
  buscar: crearBuscar(),
  filtrar: crearFiltrar(),
  ordenar: crearOrdenar(),
};
