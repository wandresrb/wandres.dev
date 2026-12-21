// Rotacion perezosa frente a rotacion ansiosa.
// Perezosa: barata, deja legible todo lo anterior con la clave vieja.
await grupo.expulsar(usuario);
await grupo.rotarClave();          // lo nuevo se cifra con la clave nueva

// Ansiosa: recifra el historico completo con la clave nueva.
for (const doc of await grupo.documentos()) {
  await doc.recifrarCon(grupo.claveActual); // costoso, y no recupera nada
}
// El expulsado ya descifro y pudo copiar lo que leyo mientras era miembro.
// Recifrar protege frente a copias del texto cifrado, no frente a su memoria.
