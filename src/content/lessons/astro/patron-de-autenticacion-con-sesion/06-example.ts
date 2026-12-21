// src/env.d.ts
declare namespace App {
  interface Locals {
    user: { id: string; nombre: string; rol: 'admin' | 'user' } | null;
  }
}
