// Tu codigo puede ramificar segun la naturaleza activa
if (import.meta.env.DEV) {
  console.debug("solo en dev: nunca llega al bundle de produccion");
}
// En build, import.meta.env.DEV es el literal false y la rama se elimina
