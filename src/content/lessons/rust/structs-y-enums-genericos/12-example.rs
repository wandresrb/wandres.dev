enum Varios<T> {
    Ninguno,
    Uno(T),
    Dos(T, T),
}

let a: Varios<i32> = Varios::Dos(3, 7);
let b: Varios<String> = Varios::Uno(String::from("solo"));
