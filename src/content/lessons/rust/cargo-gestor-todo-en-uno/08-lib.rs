pub fn suma(a: i32, b: i32) -> i32 {
    a + b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn suma_positivos() {
        assert_eq!(suma(2, 3), 5);
    }
}
