var datos = Array(0..<1_000_000)

let vista = datos          // refcount 2
for i in datos.indices {
    datos[i] += 1          // la primera escritura duplica un millon de enteros
}
print(vista.count)         // vista sigue viva hasta aqui
