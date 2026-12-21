// concepto: orden-de-la-tabla
// error: sin-caso-base-en-la-recurrencia

pub fn tabla(s: &[u8]) -> Vec<Vec<usize>> {
    let n = s.len();
    let mut t = vec![vec![0; n]; n];
    for i in (0..n).rev() {
        t[i][i] = 0;
        for j in i + 1..n {
            t[i][j] = if s[i] == s[j] {
                2 + t[i + 1][j - 1]
            } else {
                t[i + 1][j].max(t[i][j - 1])
            };
        }
    }
    t
}
