// Zustand: describes como transformar el objeto unico
useStore.setState((s) => ({ contador: s.contador + 1 }))

// Jotai: escribes en un atomo y el grafo se recalcula solo
setContador((n) => n + 1)

// Valtio: mutas la verdad viva y el seguimiento decide quien mira
estado.contador += 1

// nanostores: sustituyes el valor del observable
contador.set(contador.get() + 1)
