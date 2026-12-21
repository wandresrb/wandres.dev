struct Contenedor {
    primero: Ruidoso,
    segundo: Ruidoso,
}

fn main() {
    let _c = Contenedor {
        primero: Ruidoso("primero"),
        segundo: Ruidoso("segundo"),
    };
} // imprime: libero primero, libero segundo (campos en orden de declaración)
