pub fn paginas(total: usize, por_pagina: usize) -> usize {
    total / por_pagina + 1
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn devuelve_un_numero() {
        let n = paginas(10, 3);
        assert!(n >= 0);
    }

    #[test]
    fn diez_de_a_tres() {
        assert_eq!(paginas(10, 3), 4);
    }
}
