struct Usuario {
    nombre: String,
    email: String,
    activo: bool,
    inicios_sesion: u64,
}

let u = Usuario {
    nombre: String::from("Ada"),
    email: String::from("ada@example.com"),
    activo: true,
    inicios_sesion: 0,
};

println!("{}", u.email);
