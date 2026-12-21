contador.set(1)
contador.set(2)
contador.set(3)
// sin batch explicito: tres marcas de sucio, un solo flush en la microtarea
// los efectos corren una vez y observan 3
