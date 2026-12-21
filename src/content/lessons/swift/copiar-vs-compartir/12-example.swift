var uno = [1, 2, 3]
var dos = uno          // O(1): se comparte el bufer
dos.append(4)          // aquí, y solo aquí, se duplica el almacenamiento
print(uno)             // [1, 2, 3]
