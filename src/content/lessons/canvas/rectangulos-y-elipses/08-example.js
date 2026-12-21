ctx.roundRect(x, y, w, h, 12);                  // los cuatro radios iguales
ctx.roundRect(x, y, w, h, [12]);                // igual que el anterior
ctx.roundRect(x, y, w, h, [12, 0]);             // sup-izq y inf-der = 12; los otros 0
ctx.roundRect(x, y, w, h, [12, 0, 24]);         // sup-izq, [sup-der + inf-izq], inf-der
ctx.roundRect(x, y, w, h, [12, 0, 24, 6]);      // los cuatro, en sentido horario
