// Lo que hace un contenedor antes de repartir nada
let minimo = subview.sizeThatFits(.zero).width
let maximo = subview.sizeThatFits(.infinity).width
let flexibilidad = maximo - minimo
