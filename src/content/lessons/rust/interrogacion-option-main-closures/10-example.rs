fn procesar(lineas: &[&str]) -> Result<Vec<i32>, std::num::ParseIntError> {
    let nums = lineas.iter().map(|l| l.parse::<i32>()).collect();  // sin ? dentro
    nums
}
