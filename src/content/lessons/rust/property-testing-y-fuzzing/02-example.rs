use proptest::prelude::*;

proptest! {
    #[test]
    fn ordenar_conserva_longitud(mut v in prop::collection::vec(any::<i32>(), 0..100)) {
        let n = v.len();
        v.sort();
        prop_assert_eq!(v.len(), n);
    }
}
