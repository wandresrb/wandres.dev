Punto::nuevo(3, 7).mostrar_mayor();   // OK: i32 cumple los bounds

struct Opaco;
let p = Punto::nuevo(Opaco, Opaco);   // OK: `nuevo` no exige nada
// p.mostrar_mayor();                 // ERROR: Opaco no implementa Display
