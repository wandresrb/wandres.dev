#[derive(PartialEq)]
struct Version {
    mayor: u32,
    menor: u32,
}

fn main() {
    let a = Version { mayor: 1, menor: 4 };
    let b = Version { mayor: 1, menor: 4 };
    assert!(a == b);   // igual campo a campo
}
