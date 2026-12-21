interface Estado {
  items: Item[];
  seleccionado: Item | null;
  fase: "inactivo" | "cargando" | "listo";
}

// MAL: items es array de nada, seleccionado es null, fase es una cadena cualquiera
const malo = { items: [], seleccionado: null, fase: "inactivo" };

// BIEN: la anotacion fija la forma y conserva la union de fase
const inicial: Estado = { items: [], seleccionado: null, fase: "inactivo" };
