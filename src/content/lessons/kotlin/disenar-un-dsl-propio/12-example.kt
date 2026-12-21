val m = menu {
    opcion("Guardar", accion = "guardar")
    submenu("Editar") {
        opcion("Copiar")          // falta un argumento
    }
}
// El compilador puede señalar la llamada a submenu, o el bloque externo,
// segun cuanta informacion de tipos haya perdido por el camino.
