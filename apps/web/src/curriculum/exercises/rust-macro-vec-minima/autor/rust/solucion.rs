#[macro_export]
macro_rules! mi_vec {
    ($valor:expr; $n:expr) => {{
        let valor = $valor;
        let mut v = Vec::new();
        for _ in 0..$n {
            v.push(valor.clone());
        }
        v
    }};
    ($($x:expr),* $(,)?) => {{
        let mut v = Vec::new();
        $(v.push($x);)*
        v
    }};
}
