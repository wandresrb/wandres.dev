// Monomorfico en la practica: el predictor acierta casi siempre
for f in soloCirculos { total += f.area }        // [any Figura] con un solo tipo

// Polimorfico: el destino cambia y el predictor falla
for f in mezcla { total += f.area }             // circulos, rectangulos, poligonos
