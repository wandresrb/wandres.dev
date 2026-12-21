// antes: cableado manual de middleware, devtools y comprobaciones inexistentes
const store = createStore(rootReducer, composeWithDevTools(applyMiddleware(thunk)))

// despues: mismo rootReducer, mismas acciones, garantias nuevas
const store = configureStore({ reducer: rootReducer })
