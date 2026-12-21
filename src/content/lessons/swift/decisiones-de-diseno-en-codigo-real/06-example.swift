// Version ingenua: dos busquedas y, si Value es una coleccion, dos copias
if var lista = indice[clave] {
    lista.append(x)
    indice[clave] = lista
} else {
    indice[clave] = [x]
}

// Version de la stdlib: una busqueda, cero copias
indice[clave, default: []].append(x)
