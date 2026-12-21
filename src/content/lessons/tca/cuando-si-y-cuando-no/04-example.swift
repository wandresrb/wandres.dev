// Legítimo: la clave identifica el dato en un almacén que existe fuera del proceso
@Shared(.appStorage("temaOscuro")) var temaOscuro = false
@Shared(.fileStorage(.documentsDirectory.appending(component: "borrador.json")))
var borrador = Borrador()
