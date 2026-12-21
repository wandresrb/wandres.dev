macro_rules! busca_par {
    ($iter:expr) => {{
        let mut hallado = None;
        'salida: for x in $iter {   // esta etiqueta pertenece a la macro
            if *x % 2 == 0 { hallado = Some(x); break 'salida; }
        }
        hallado
    }};
}

fn main() {
    let datos = [1, 3, 4, 7];
    'salida: for _ in 0..1 {                 // el usuario reusa el nombre 'salida
        let par = busca_par!(&datos);
        assert_eq!(par, Some(&4));
        break 'salida;                       // rompe SU bucle, no el de la macro
    }
}
