use practice::mi_vec;

fn contador() -> impl FnMut() -> i32 {
    let mut n = 0;
    move || {
        n += 1;
        n
    }
}

mod rust_macro_rules {
    use super::*;

    #[test]
    fn sin_elementos() {
        let v: Vec<i32> = mi_vec![];
        assert_eq!(v, []);
    }

    #[test]
    fn un_elemento() {
        let v: Vec<i32> = mi_vec![7];
        assert_eq!(v, [7]);
    }

    #[test]
    fn varios_en_orden() {
        let v: Vec<i32> = mi_vec![3, 1, 2];
        assert_eq!(v, [3, 1, 2]);
    }

    #[test]
    fn expresiones() {
        let base = 10;
        let v: Vec<i32> = mi_vec![base, base + 1, base * 2];
        assert_eq!(v, [10, 11, 20]);
    }

    #[test]
    fn coma_al_final() {
        let v: Vec<&str> = mi_vec!["uno", "dos",];
        assert_eq!(v, ["uno", "dos"]);
    }

    #[test]
    fn cada_elemento_se_evalua_una_vez() {
        let mut siguiente = contador();
        let v: Vec<i32> = mi_vec![siguiente(), siguiente(), siguiente()];
        assert_eq!(v, [1, 2, 3]);
    }

    #[test]
    fn un_valor_repetido() {
        let v: Vec<i32> = mi_vec![0; 4];
        assert_eq!(v, [0, 0, 0, 0]);
    }

    #[test]
    fn repetir_un_string() {
        let v: Vec<String> = mi_vec![String::from("ja"); 3];
        assert_eq!(v, ["ja", "ja", "ja"]);
    }

    #[test]
    fn repetir_cero_veces() {
        let v: Vec<String> = mi_vec![String::from("nada"); 0];
        assert_eq!(v, Vec::<String>::new());
    }

    #[test]
    fn el_valor_repetido_se_evalua_una_vez() {
        let mut siguiente = contador();
        let v: Vec<i32> = mi_vec![siguiente(); 3];
        assert_eq!(v, [1, 1, 1]);
        assert_eq!(siguiente(), 2);
    }

    #[test]
    fn la_cantidad_es_una_expresion() {
        let filas = 2;
        let v: Vec<char> = mi_vec!['x'; filas + 1];
        assert_eq!(v, ['x', 'x', 'x']);
    }
}
