type Peticion =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "empty" }                        // exito sin resultados: un estado propio
  | { status: "success"; data: Usuario[] }     // exito con al menos un dato
  | { status: "error"; error: Error }
