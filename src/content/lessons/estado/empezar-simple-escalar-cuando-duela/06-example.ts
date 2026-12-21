// Antes: un slice de Redux para alternar una barra lateral.
// createSlice, tipos de accion, reducer, selector y provider... para un booleano.

// Despues: la misma funcionalidad en un store ligero.
const useUI = create<{ abierta: boolean; alternar: () => void }>((set) => ({
  abierta: true,
  alternar: () => set((s) => ({ abierta: !s.abierta })),
}));
// desaparecen el provider, los tipos de accion y el reducer entero
