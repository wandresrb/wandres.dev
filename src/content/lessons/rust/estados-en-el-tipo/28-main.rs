enum Direccion {
    Norte,
    Sur,
    Este,
    Oeste,
}

fn girar_a_la_derecha(d: Direccion) -> Direccion {
    match d {
        Direccion::Norte => Direccion::Este,
        Direccion::Este => Direccion::Sur,
        Direccion::Sur => Direccion::Oeste,
    }
}
