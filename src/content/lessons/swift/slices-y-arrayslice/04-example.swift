let base = [10, 20, 30, 40, 50]
let trozo = base[2...]

print(trozo.startIndex)   // 2, no 0
print(trozo.count)        // 3
print(trozo[2])           // 30, el primer elemento
print(trozo[0])           // CRASH: indice fuera de rango
