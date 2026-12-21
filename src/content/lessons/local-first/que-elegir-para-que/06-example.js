// Escrito desde el primer dia, la migracion futura cuesta veinte lineas
const VERSION = 2;
const crudo = JSON.parse(localStorage.getItem("ajustes") ?? "null");
const ajustes =
  crudo === null ? porDefecto()
  : crudo.version === VERSION ? crudo
  : migrar(crudo); // el lector antiguo se mantiene, no se borra
