// Comprobar en que regimen estas de verdad, y no en el que creias
const modo = db.selectValue("PRAGMA journal_mode");   // delete, wal, memory...
const sinc = db.selectValue("PRAGMA synchronous");    // 0, 1, 2, 3
console.log({ modo, sinc });
