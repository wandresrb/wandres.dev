// src/lib/bindings.ts — GENERADO, no se edita
export type ProyectoResumen = { id: number; nombre: string; numeroFicheros: number };
export type ErrorPayload = { code: string; message: string };

export const commands = {
  async cargarProyecto(id: number): Promise<Result<ProyectoResumen, ErrorPayload>> { … },
  async guardarProyecto(id: number, contenido: string): Promise<Result<null, ErrorPayload>> { … },
};
