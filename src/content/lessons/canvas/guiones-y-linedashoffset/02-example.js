ctx.setLineDash([12, 6]);       // 12 unidades pintadas, 6 vacias, y repite
ctx.setLineDash([12, 6, 3, 6]); // guion largo, hueco, punto, hueco
ctx.setLineDash([]);            // vuelve a linea continua
ctx.getLineDash();              // devuelve una copia del array actual
