fn normaliza(x: f64) -> f64 {
    if x.is_nan() { 0.0 } else { x }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn nan_se_vuelve_cero() {
        assert_eq!(normaliza(f64::NAN), 0.0);
    }
}
