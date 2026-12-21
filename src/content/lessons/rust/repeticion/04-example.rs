macro_rules! vector {
    ( $( $x:expr ),* ) => {{
        let mut v = Vec::new();
        $(
            v.push($x);
        )*
        v
    }};
}

fn main() {
    let nums = vector![10, 20, 30];
    assert_eq!(nums, vec![10, 20, 30]);

    let vacio: Vec<i32> = vector![];
    assert!(vacio.is_empty());
}
