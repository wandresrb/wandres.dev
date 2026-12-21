for x in (1..=3).map(|n| n * 10) {
    println!("{x}");                 // 10, 20, 30
}
let cuantos = "abracadabra".chars().filter(|c| *c == 'a').count();  // 5
