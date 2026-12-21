fn main() {
    let r = Recurso { nombre: String::from("x") };
    // r.drop();   // ERROR E0040: explicit use of destructor method
    drop(r);       // correcto: la funcion libre mueve r y lo destruye una vez
}
