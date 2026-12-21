let mut nums = vec![3, 1, 2];
nums.sort();                       // i32: Ord  ⇒  sort disponible
assert_eq!(nums, vec![1, 2, 3]);

struct SinOrden(i32);
let mut raros = vec![SinOrden(3), SinOrden(1)];
// raros.sort();                   // ERROR: SinOrden no implementa Ord
