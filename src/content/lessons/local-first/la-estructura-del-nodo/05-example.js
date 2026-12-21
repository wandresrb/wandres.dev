// Un nodo de RGA: cuatro campos y ni uno mas
const nodo = {
  id: { contador: 5, replica: "ana" },     // sello propio, unico y estable
  padre: { contador: 4, replica: "ana" },  // sello del vecino izquierdo al nacer
  valor: " ",                              // el contenido visible
  borrado: false                           // lapida logica
};
