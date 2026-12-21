let suma = (1..=5).fold(0, |acc, x| acc + x);        // 15
let producto = (1..=5).fold(1, |acc, x| acc * x);    // 120
let concat = ["a", "b", "c"]
    .iter()
    .fold(String::new(), |mut s, x| { s.push_str(x); s });  // "abc"
