struct Perfil {
    nombre: String,
    edad: u32,
}

fn main() {
    let p = Perfil { nombre: String::from("Ada"), edad: 36 };
    let n = p.nombre;         // move PARCIAL: se mueve solo el campo `nombre`
    println!("{}", p.edad);   // OK: `edad` es Copy y no se movió
    // println!("{}", p.nombre); // ERROR E0382: `p.nombre` fue movido
    println!("{n}");
}
