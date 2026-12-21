// pull asíncrono: cada vuelta del bucle hace un next bajo demanda
for await (const linea of leerPorLineas(fichero)) {
  procesar(linea); // la fuente no adelanta trabajo: espera a que pidas la siguiente
}
