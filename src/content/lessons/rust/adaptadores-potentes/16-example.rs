let v = [1, 2, 3, 4];
let w: Vec<&[i32]> = v.windows(2).collect(); // [1,2], [2,3], [3,4]
let c: Vec<&[i32]> = v.chunks(2).collect();  // [1,2], [3,4]
assert_eq!(w.len(), 3);
assert_eq!(c.len(), 2);
