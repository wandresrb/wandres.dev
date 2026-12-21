// El store viaja por contexto como un único valor tipado
const Ctx = createContext<[typeof doc, typeof setDoc]>();
// Con diez signals sueltos tendrías que empaquetar diez pares a mano
