let congelado = a
congelado.buffer.datos.append(2)   // COMPILA: no se muta el struct, se muta el objeto
print(a.buffer.datos)              // [1, 2]
