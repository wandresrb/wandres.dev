use practice::{Area, Circulo, Rectangulo, Triangulo, area_mixta, area_total, la_mayor, leer};

fn r2(x: f64) -> f64 {
    (x * 100.0).round() / 100.0
}

fn plano(lineas: &[&str]) -> Vec<Box<dyn Area>> {
    let mut figuras = Vec::new();
    for linea in lineas {
        figuras.push(leer(linea).unwrap());
    }
    figuras
}

mod rust_traits {
    use super::*;

    #[test]
    fn circulo() {
        assert_eq!(r2(Circulo { radio: 1.0 }.area()), 3.14);
        assert_eq!(r2(Circulo { radio: 2.0 }.area()), 12.57);
    }

    #[test]
    fn rectangulo() {
        assert_eq!(r2(Rectangulo { ancho: 3.0, alto: 4.0 }.area()), 12.0);
    }

    #[test]
    fn triangulo_rectangulo() {
        assert_eq!(r2(Triangulo { a: 3.0, b: 4.0, c: 5.0 }.area()), 6.0);
    }

    #[test]
    fn triangulo_de_lados_iguales() {
        assert_eq!(r2(Triangulo { a: 2.0, b: 2.0, c: 2.0 }.area()), 1.73);
    }
}

mod rust_genericos {
    use super::*;

    #[test]
    fn solo_circulos() {
        let circulos = [Circulo { radio: 1.0 }, Circulo { radio: 2.0 }];
        assert_eq!(r2(area_total(&circulos)), 15.71);
    }

    #[test]
    fn solo_rectangulos() {
        let mesas = [
            Rectangulo { ancho: 2.0, alto: 1.0 },
            Rectangulo { ancho: 1.5, alto: 1.5 },
            Rectangulo { ancho: 3.0, alto: 0.5 },
        ];
        assert_eq!(r2(area_total(&mesas)), 5.75);
    }

    #[test]
    fn lista_vacia() {
        let ninguno: [Triangulo; 0] = [];
        assert_eq!(area_total(&ninguno), 0.0);
    }
}

mod rust_dyn_trait {
    use super::*;

    #[test]
    fn leer_cada_figura() {
        assert_eq!(r2(leer("circulo 2").unwrap().area()), 12.57);
        assert_eq!(r2(leer("rectangulo 3 4").unwrap().area()), 12.0);
        assert_eq!(r2(leer("triangulo 3 4 5").unwrap().area()), 6.0);
        assert_eq!(r2(leer("  rectangulo   0.5  8 ").unwrap().area()), 4.0);
    }

    #[test]
    fn leer_rechaza_lo_que_no_es_figura() {
        assert_eq!(leer("hexagono 2").is_err(), true);
        assert_eq!(leer("").is_err(), true);
        assert_eq!(leer("circulo").is_err(), true);
        assert_eq!(leer("circulo dos").is_err(), true);
        assert_eq!(leer("rectangulo 3").is_err(), true);
        assert_eq!(leer("rectangulo 3 4 5").is_err(), true);
    }

    #[test]
    fn leer_rechaza_medidas_imposibles() {
        assert_eq!(leer("circulo -1").is_err(), true);
        assert_eq!(leer("rectangulo 3 0").is_err(), true);
        assert_eq!(leer("triangulo 1 1 5").is_err(), true);
        assert_eq!(leer("triangulo 1 2 3").is_err(), true);
    }

    #[test]
    fn area_de_un_plano_mezclado() {
        let figuras = plano(&["rectangulo 3 4", "circulo 1", "triangulo 3 4 5"]);
        assert_eq!(r2(area_mixta(&figuras)), 21.14);
    }

    #[test]
    fn plano_vacio() {
        assert_eq!(area_mixta(&[]), 0.0);
        assert_eq!(la_mayor(&[]), None);
    }

    #[test]
    fn la_mayor_figura() {
        let figuras = plano(&["circulo 1", "rectangulo 3 4", "circulo 2", "triangulo 3 4 5"]);
        assert_eq!(la_mayor(&figuras), Some(2));
    }

    #[test]
    fn empate_gana_la_primera() {
        let figuras = plano(&["rectangulo 2 3", "triangulo 3 4 5", "rectangulo 1 6"]);
        assert_eq!(la_mayor(&figuras), Some(0));
    }
}
