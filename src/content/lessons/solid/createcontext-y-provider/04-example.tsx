import { createContext } from "solid-js";

const TemaContext = createContext<"claro" | "oscuro">("claro");
//    ^ objeto con { id, Provider, defaultValue }
