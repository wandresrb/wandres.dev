// Descarga: solo la URL, el resultado llega al delegado.
sesion.downloadTask(with: url).resume()

// Subida: siempre desde fichero, nunca desde memoria.
var peticion = URLRequest(url: destino)
peticion.httpMethod = "PUT"
sesion.uploadTask(with: peticion, fromFile: ficheroLocal).resume()
