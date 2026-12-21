import { combineReducers } from "redux";
// el arbol unico se ensambla desde reducers puros por rama
const reducerRaiz = combineReducers({ contador, tareas, sesion });
