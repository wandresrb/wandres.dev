use practice::VecMinimo;
use std::panic::{self, AssertUnwindSafe};
use std::rc::Rc;

fn con(valores: &[i32]) -> VecMinimo<i32> {
    let mut v = VecMinimo::new();
    for &x in valores {
        v.push(x);
    }
    v
}

fn entra_en_panico(f: impl FnOnce()) -> bool {
    panic::catch_unwind(AssertUnwindSafe(f)).is_err()
}

mod rust_api_segura {
    use super::*;

    #[test]
    fn vacio_no_tiene_nada() {
        let v: VecMinimo<i32> = VecMinimo::new();
        assert_eq!((v.len(), v.capacity(), v.get(0)), (0, 0, None));
        assert_eq!(v.as_slice(), []);
    }

    #[test]
    fn get_no_pasa_de_len() {
        let v = con(&[1, 2, 3]);
        assert_eq!(v.capacity(), 4);
        assert_eq!((v.get(2), v.get(3), v.get(100)), (Some(&3), None, None));
    }

    #[test]
    fn get_mut_no_pasa_de_len() {
        let mut v = con(&[1, 2, 3]);
        assert_eq!(v.get_mut(3), None);
        *v.get_mut(0).unwrap() = 7;
        assert_eq!(v.as_slice(), [7, 2, 3]);
    }

    #[test]
    fn pop_en_vacio_es_none() {
        let mut v = con(&[1]);
        assert_eq!((v.pop(), v.pop(), v.pop()), (Some(1), None, None));
        assert_eq!(v.len(), 0);
    }

    #[test]
    fn insert_fuera_de_rango_entra_en_panico() {
        let mut v = con(&[1, 2]);
        let paniquea = entra_en_panico(|| v.insert(3, 9));
        assert_eq!((paniquea, v.as_slice()), (true, &[1, 2][..]));
    }

    #[test]
    fn remove_fuera_de_rango_entra_en_panico() {
        let mut v = con(&[1, 2, 3]);
        let paniquea = entra_en_panico(|| {
            v.remove(3);
        });
        assert_eq!((paniquea, v.as_slice()), (true, &[1, 2, 3][..]));
    }

    #[test]
    fn rechaza_los_tipos_de_tamano_cero() {
        let paniquea = entra_en_panico(|| {
            VecMinimo::<()>::new();
        });
        assert!(paniquea, "VecMinimo::<()>::new() tenía que entrar en pánico");
    }
}

mod rust_unsafe_e_invariantes {
    use super::*;

    #[test]
    fn push_y_pop_en_orden() {
        let mut v = con(&[1, 2, 3]);
        assert_eq!(
            [v.pop(), v.pop(), v.pop(), v.pop()],
            [Some(3), Some(2), Some(1), None]
        );
    }

    #[test]
    fn la_capacidad_se_duplica() {
        let mut v = VecMinimo::new();
        let mut capacidades = Vec::new();
        for x in 0..9 {
            v.push(x);
            capacidades.push(v.capacity());
        }
        assert_eq!(capacidades, [4, 4, 4, 4, 8, 8, 8, 8, 16]);
    }

    #[test]
    fn crecer_conserva_los_valores() {
        let esperado: Vec<i32> = (0..1000).collect();
        let v = con(&esperado);
        assert_eq!(v.as_slice(), esperado);
    }

    #[test]
    fn insert_corre_los_de_la_derecha() {
        let mut v = con(&[1, 2, 4]);
        v.insert(2, 3);
        v.insert(0, 0);
        v.insert(5, 5);
        assert_eq!(v.as_slice(), [0, 1, 2, 3, 4, 5]);
    }

    #[test]
    fn insert_cuando_esta_lleno() {
        let mut v = con(&[1, 2, 3, 4]);
        v.insert(1, 9);
        assert_eq!((v.as_slice(), v.capacity()), (&[1, 9, 2, 3, 4][..], 8));
    }

    #[test]
    fn remove_cierra_el_hueco() {
        let mut v = con(&[1, 2, 3, 4]);
        assert_eq!((v.remove(1), v.remove(2)), (2, 4));
        assert_eq!(v.as_slice(), [1, 3]);
    }

    #[test]
    fn textos_que_viven_en_el_monton() {
        let mut v = VecMinimo::new();
        for palabra in ["sol", "mar", "luz", "pan", "té"] {
            v.push(String::from(palabra));
        }
        v.insert(0, String::from("hoy"));
        let quitada = v.remove(2);
        assert_eq!(quitada, "mar");
        assert_eq!(v.as_slice(), ["hoy", "sol", "luz", "pan", "té"]);
    }

    #[test]
    fn pop_y_remove_entregan_el_valor() {
        let r = Rc::new(());
        let mut v = VecMinimo::new();
        for _ in 0..3 {
            v.push(Rc::clone(&r));
        }
        let a = v.pop();
        let b = v.remove(0);
        assert_eq!(Rc::strong_count(&r), 4);
        drop((a, b));
        assert_eq!(Rc::strong_count(&r), 2);
    }

    #[test]
    fn soltar_el_vec_suelta_cada_valor() {
        let r = Rc::new(());
        let mut v = VecMinimo::new();
        for _ in 0..10 {
            v.push(Rc::clone(&r));
        }
        assert_eq!(Rc::strong_count(&r), 11);
        drop(v);
        assert_eq!(Rc::strong_count(&r), 1);
    }
}
