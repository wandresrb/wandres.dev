// src/env.d.ts
declare namespace App {
  interface Locals {
    usuario: { id: string; nombre: string } | null;
    idioma: 'es' | 'en';
  }
}
