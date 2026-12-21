macro_rules! cuadrado {
    ($x:expr) => {{
        let v = $x;   // evaluado exactamente una vez
        v * v
    }};
}
