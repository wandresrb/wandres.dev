macro_rules! mi_vec {
    ( $( $x:expr ),* ) => {
        {
            let mut v = Vec::new();
            $( v.push($x); )*
            v
        }
    };
}

fn main() {
    let notas = mi_vec![7, 4 + 1, 9];
    println!("{notas:?}");
}
