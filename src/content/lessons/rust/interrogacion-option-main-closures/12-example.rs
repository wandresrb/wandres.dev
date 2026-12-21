fn procesar(lineas: &[&str]) -> Result<Vec<i32>, std::num::ParseIntError> {
    lineas.iter().map(|l| l.parse::<i32>()).collect()   // Result<Vec<i32>, _>
}
