let nombres = ["ada", "alan", "grace"];
let largos: Vec<usize> = nombres.iter().map(|s| s.len()).collect();
// [3, 4, 5]: de &str a usize
