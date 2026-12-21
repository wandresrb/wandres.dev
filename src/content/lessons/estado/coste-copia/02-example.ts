// MAL: copia profunda innecesaria, O(nodos totales)
const next = structuredClone(state);
next.user.name = "Grace";

// BIEN: copia superficial del camino, O(profundidad), con sharing
const next2 = { ...state, user: { ...state.user, name: "Grace" } };
