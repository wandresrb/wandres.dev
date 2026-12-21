// Estado mutable: el cambio es INDETECTABLE por referencia
const state = { user: { name: "Ada" }, todos: [] };
state.user.name = "Grace";     // misma referencia
state === state;               // true -> nadie sabe que algo cambio

// Estado inmutable: cada cambio produce una referencia nueva
const next = { ...state, user: { ...state.user, name: "Grace" } };
next === state;                // false -> el cambio es DETECTABLE en O(1)
next.todos === state.todos;    // true  -> lo que no cambio se COMPARTE
