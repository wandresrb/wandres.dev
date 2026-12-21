struct Punto { x: i32, y: i32 }
struct Linea { desde: Punto, hasta: Punto }

let linea = Linea {
    desde: Punto { x: 0, y: 0 },
    hasta: Punto { x: 3, y: 4 },
};

// desestructuracion anidada: bajamos hasta las coordenadas de golpe
let Linea { desde: Punto { x: x0, y: y0 }, hasta: Punto { x: x1, y: y1 } } = linea;
println!("de ({x0},{y0}) a ({x1},{y1})");
