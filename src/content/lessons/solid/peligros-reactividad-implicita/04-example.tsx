const state = createMutable({ carrito: { total: 0, items: [] as any[] } });

function registrar(destino: { total: number }) {
  // esta funcion ni sabe que 'destino' es reactivo
  destino.total = 999; // muta el estado global desde aqui
}

registrar(state.carrito); // accion a distancia: el total cambia, y la vista reacciona
