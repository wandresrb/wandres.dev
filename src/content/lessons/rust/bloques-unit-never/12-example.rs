fn primer_par(nums: &[i32]) -> i32 {
    let Some(&x) = nums.iter().find(|n| *n % 2 == 0) else {
        return -1; // el else diverge: su tipo es !
    };
    x // aquí x existe con seguridad
}
