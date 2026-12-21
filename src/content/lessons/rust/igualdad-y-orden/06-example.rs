fn main() {
    let nan = f64::NAN;
    assert!(nan != nan);              // NaN nunca es igual a si mismo
    assert!(!(1.0 < nan));            // toda comparacion con NaN es falsa
    assert!(!(1.0 > nan));            // ni menor, ni mayor, ni igual: incomparable
    assert_eq!(nan.partial_cmp(&1.0), None); // partial_cmp lo confiesa con None
}
