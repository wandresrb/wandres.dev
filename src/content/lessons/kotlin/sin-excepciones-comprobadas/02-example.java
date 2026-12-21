// La reacción más frecuente del programador obligado no es manejar el fallo:
try {
    return leerFichero(ruta);
} catch (IOException e) {
    throw new RuntimeException(e);   // el aviso se convierte en ceremonia
}
