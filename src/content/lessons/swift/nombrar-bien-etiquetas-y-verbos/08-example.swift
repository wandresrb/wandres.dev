// Correcto: el metodo ya dice que se anade un elemento
lista.añadir(elemento)

// Peligroso: dos enteros sin etiqueta y sin simetria
func recortar(_ inicio: Int, _ fin: Int)
recortar(3, 9)     // cual es cual, y estan incluidos

// Reparado
func recortar(desde inicio: Int, hasta fin: Int)
