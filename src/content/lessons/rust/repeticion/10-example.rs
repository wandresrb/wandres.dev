macro_rules! cuenta {
    ( $( $x:expr ),* $(,)? ) => {
        0usize $( + { let _ = &$x; 1 } )*
    };
}

const N: usize = cuenta!(a, b, c); // expande a  0usize + 1 + 1 + 1  == 3
