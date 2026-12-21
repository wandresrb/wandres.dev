// Redux clasico: cableado manual y fragil, esto es lo que ya NO escribes
import { createStore, applyMiddleware, combineReducers, compose } from "redux";
import thunk from "redux-thunk";

const raiz = combineReducers({ contador, sesion });
const componer =
  (globalThis as any).__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ ?? compose;
const store = createStore(raiz, componer(applyMiddleware(thunk)));
