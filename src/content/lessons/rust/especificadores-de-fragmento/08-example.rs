macro_rules! primero {
    ($primero:tt $($resto:tt)*) => {
        // captura el primer arbol de tokens y descarta el resto
        stringify!($primero)
    };
}

assert_eq!(primero!(a b c), "a");
assert_eq!(primero!((1 + 2) * 3), "(1 + 2)"); // un grupo entre parentesis es UN tt
