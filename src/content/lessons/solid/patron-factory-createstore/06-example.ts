import { createContext } from "solid-js";
import { createContadorStore, type ContadorStore } from "./store/contador";

// El contexto habla en terminos del tipo derivado, nunca desactualizado.
export const ContadorCtx = createContext<ContadorStore>();
