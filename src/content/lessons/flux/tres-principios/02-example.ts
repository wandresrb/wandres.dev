import { createStore } from 'redux' // en 2026: configureStore de @reduxjs/toolkit

const store = createStore(reducer)

store.getState()                                    // leer: siempre permitido
store.dispatch({ type: 'contador/incrementado' })   // cambiar: unica via legal
// store.state = 99                                 // no existe: el estado no se asigna
