// El ciclo de vida de un dato optimista, hecho tipo
type Optimista<T> =
  | { estado: "confirmado"; valor: T }             // el servidor dijo si
  | { estado: "pendiente"; valor: T; previo: T }   // prediccion + snapshot
  | { estado: "fallido"; valor: T };               // hay que revertir a previo
