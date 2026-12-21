const usuarios: Usuario[] = [];
const primero = usuarios[0]; // el tipo dice Usuario; en ejecución es undefined
primero.nombre.trim();       // compila y revienta

const emails: Record<string, string> = {};
emails["ausente"].toLowerCase(); // el tipo promete una cadena que no existe

const puntuaciones: number[] = [1, 2, 3];
const cualquiera: unknown[] = puntuaciones; // varianza permisiva
cualquiera.push("texto");                   // la lista de números ya no lo es
