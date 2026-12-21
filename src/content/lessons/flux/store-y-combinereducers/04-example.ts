import { combineReducers } from 'redux'

const reducerRaiz = combineReducers({
  usuario: usuarioReducer, // gobierna estado.usuario y nada mas
  todos: todosReducer,     // gobierna estado.todos y nada mas
  ui: uiReducer,           // gobierna estado.ui y nada mas
})

// El arbol resultante:
// { usuario: {...}, todos: {...}, ui: {...} }
