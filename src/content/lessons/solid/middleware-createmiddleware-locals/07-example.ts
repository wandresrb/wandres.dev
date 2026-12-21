// src/global.d.ts
import "@solidjs/start/server";

declare module "@solidjs/start/server" {
  interface RequestEventLocals {
    inicio: number;
    user: { id: string; email: string } | null;
  }
}
