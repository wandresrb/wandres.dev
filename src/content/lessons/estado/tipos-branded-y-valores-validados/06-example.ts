const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Email = Marcado<string, "Email">;

export function crearEmail(bruto: string): Email | null {
  const limpio = bruto.trim().toLowerCase();
  return EMAIL.test(limpio) ? (limpio as Email) : null;
}

export function enviarBienvenida(destino: Email) {
  // aquí no se valida nada: el tipo ya lo prueba
}
