store.set({ id: 'post-1', data });     // anade o reemplaza
const entrada = store.get('post-1');   // recupera por id
if (store.has('post-2')) { /* ... */ } // comprueba existencia
store.delete('post-3');                // elimina una
store.clear();                          // vacia la coleccion entera
