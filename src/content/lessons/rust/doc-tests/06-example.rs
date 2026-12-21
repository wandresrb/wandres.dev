/// Suma los elementos de un vector.
///
/// ```
/// # use micrate::suma_total;
/// let datos = vec![1, 2, 3, 4];
/// assert_eq!(suma_total(&datos), 10);
/// ```
pub fn suma_total(v: &[i32]) -> i32 {
    v.iter().sum()
}
