#[derive(Getters)]
struct Usuario {
    nombre: String,
    edad: u32,
}

let u = Usuario { nombre: "Ada".into(), edad: 36 };
assert_eq!(u.nombre(), "Ada");   // metodo generado por la macro
assert_eq!(*u.edad(), 36);       // metodo generado por la macro
