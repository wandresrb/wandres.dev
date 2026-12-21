// Aceptable: fallo aqui significa binario roto, no dato inesperado
let esquema = Bundle.module.url(forResource: "esquema", withExtension: "json")!

// Mejor todavia: convertir la aserción en un mensaje util
guard let esquema = Bundle.module.url(forResource: "esquema", withExtension: "json") else {
    preconditionFailure("Falta esquema.json en el bundle: build mal configurado")
}
