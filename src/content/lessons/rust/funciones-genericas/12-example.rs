#[derive(PartialEq, PartialOrd)]
struct Version(u32, u32);

let v = max(Version(1, 2), Version(1, 5));   // Version cumple el bound: funciona
