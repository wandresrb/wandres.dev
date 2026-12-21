import { call, put } from "redux-saga/effects";
import { api } from "./api";

const efecto = call(api.getUsuario, "7");
// efecto es aproximadamente:
// { '@@redux-saga/IO': true, combinator: false, type: 'CALL',
//   payload: { context: null, fn: api.getUsuario, args: ['7'] } }

// Comparar dos descripciones es comparar dos objetos, sin red y sin mocks.
const mismo = JSON.stringify(Object.keys(call(api.getUsuario, "7").payload));
const despacho = put({ type: "usuario/exito", payload: { id: "7" } });
