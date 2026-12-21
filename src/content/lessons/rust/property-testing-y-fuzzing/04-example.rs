proptest! {
    #[test]
    fn suma_nunca_desborda(a in any::<i32>(), b in any::<i32>()) {
        let _ = a + b;   // fallara y se reducira hacia a=1, b=i32::MAX o similar
    }
}
