fn multiplicador(factor: i32) -> impl Fn(i32) -> i32 {
    move |x| x * factor
}

let por3 = multiplicador(3);
println!("{}", por3(10)); // 30
