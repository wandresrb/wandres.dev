// SolidStart: una server function type-safe, llamable desde el cliente
async function guardarNota(texto: string) {
  "use server";
  return db.notas.insert({ texto });
}
