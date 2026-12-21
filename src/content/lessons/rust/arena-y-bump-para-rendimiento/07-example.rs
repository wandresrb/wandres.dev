use bumpalo::collections::Vec as BumpVec;

let arena = Bump::new();
let mut v = BumpVec::new_in(&arena);      // Vec cuya memoria sale de la arena
v.push(1);
v.push(2);
