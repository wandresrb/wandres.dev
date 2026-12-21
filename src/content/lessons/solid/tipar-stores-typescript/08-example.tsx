import { createContext } from "solid-js";

// El contexto transporta el par tipado de extremo a extremo
const EstadoCtx = createContext<[Store<Estado>, SetStoreFunction<Estado>]>();
