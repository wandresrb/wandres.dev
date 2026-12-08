use practice::Vector;

/// Un vector al que se agregaron estos valores, en orden.
fn con(valores: &[i64]) -> Vector {
    let mut v = Vector::default();
    for &x in valores {
        v.agregar(x);
    }
    v
}

mod realocacion {
    use super::*;

    #[test]
    fn conserva_los_valores() {
        let v = con(&[1, 2, 3]);
        assert_eq!(v.leer(0), Some(1));
        assert_eq!(v.leer(2), Some(3));
        assert_eq!(v.leer(3), None);
    }

    #[test]
    fn reservar_de_menos() {
        let mut v = con(&[7]);
        v.reservar(1);
        assert_eq!(v.capacidad(), 1);
        assert_eq!(v.leer(0), Some(7));
    }
}

mod costo_amortizado {
    use super::*;

    #[test]
    fn cinco_agregar() {
        let v = con(&[1, 2, 3, 4, 5]);
        assert_eq!(v.capacidad(), 8);
        assert_eq!(v.copias(), 7);
    }

    #[test]
    fn reservar_evita_copias() {
        let mut v = Vector::default();
        v.reservar(4);
        for x in [1, 2, 3, 4] {
            v.agregar(x);
        }
        assert_eq!(v.capacidad(), 4);
        assert_eq!(v.copias(), 0);
    }
}
