let base = [10, 20, 30, 40, 50]
let trozo = base[2...]          // ArraySlice<Int>, coste constante
print(trozo)                    // [30, 40, 50]
print(type(of: trozo))          // ArraySlice<Int>
