// Solo si la contencion entre pestanas es un problema medido, no por si acaso
const db = new sqlite3.oo1.OpfsDb("file:cuaderno.sqlite3?opfs-unlock-asap=1");
// Y la salida de emergencia ante una base ilegible
const limpia = new sqlite3.oo1.OpfsDb("file:cuaderno.sqlite3?delete-before-open=1");
