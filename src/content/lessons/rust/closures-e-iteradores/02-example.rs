let nums = [1, 2, 3, 4, 5, 6];
let mut total = 0;
for &n in &nums {
    if n % 2 == 0 {
        total += n * n;
    }
}
// total == 56
