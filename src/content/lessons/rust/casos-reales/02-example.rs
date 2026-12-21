macro_rules! vector {
    // Regla 1: sin argumentos, un Vec vacio.
    () => {
        Vec::new()
    };
    // Regla 2: un elemento repetido n veces, como vec![0; 5].
    ($elem:expr; $n:expr) => {
        ::std::vec::from_elem($elem, $n)
    };
    // Regla 3: una lista de elementos, con coma final opcional.
    ($( $x:expr ),+ $(,)?) => {{
        let mut v = Vec::new();
        $( v.push($x); )+
        v
    }};
}

fn main() {
    let a: Vec<i32> = vector![];        // regla 1
    let b = vector![7; 3];              // regla 2  ->  [7, 7, 7]
    let c = vector![1, 2, 3];           // regla 3
    assert_eq!((a.len(), b, c), (0, vec![7, 7, 7], vec![1, 2, 3]));
}
