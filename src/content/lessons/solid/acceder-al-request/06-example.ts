// app.d.ts  —  tipar los locals una sola vez
declare module "@solidjs/start/env" {
  interface RequestEventLocals {
    usuario?: { id: string; rol: "admin" | "editor" };
  }
}
