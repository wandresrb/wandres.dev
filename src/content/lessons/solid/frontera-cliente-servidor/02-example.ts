// data/usuarios.ts
"use server";
import { db } from "../server/db";        // alcanzable SOLO desde cuerpos de servidor
import { API_KEY } from "../server/env";   // por tanto, jamas entra al bundle del cliente

export async function buscar(q: string) {
  return db.usuarios.buscar(q, API_KEY);
}
