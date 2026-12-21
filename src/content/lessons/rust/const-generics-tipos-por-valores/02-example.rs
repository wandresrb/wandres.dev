struct Vector<const N: usize> {
    datos: [f64; N],
}

impl<const N: usize> Vector<N> {
    fn ceros() -> Vector<N> {
        Vector { datos: [0.0; N] }
    }
    fn dimension(&self) -> usize {
        N                       // la constante es accesible como valor
    }
}

fn main() {
    let a = Vector::<3>::ceros();   // tipo Vector<3>
    let b = Vector::<4>::ceros();   // tipo Vector<4>, distinto
    assert_eq!(a.dimension(), 3);
    // let _ = a == b;              // ni siquiera son el mismo tipo
}
