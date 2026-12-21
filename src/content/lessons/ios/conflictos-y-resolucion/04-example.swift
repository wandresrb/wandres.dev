func fusionar(servidor: CKRecord, cliente: CKRecord, ancestro: CKRecord) -> CKRecord {
    let salida = servidor                      // partimos de la version viva del servidor
    for clave in cliente.allKeys() {
        let base = ancestro[clave] as? NSObject
        let mio = cliente[clave] as? NSObject
        let suyo = servidor[clave] as? NSObject
        if mio != base && suyo == base {
            salida[clave] = cliente[clave]     // solo yo cambie este campo: mi valor manda
        } else if mio != base && suyo != base && mio != suyo {
            salida[clave] = resolverDominio(clave: clave, mio: cliente, suyo: servidor)
        }
    }
    return salida
}
