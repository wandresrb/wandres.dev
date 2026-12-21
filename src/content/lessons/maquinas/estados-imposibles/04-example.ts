type Peticion =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: Usuario }
  | { status: "error"; error: Error }
