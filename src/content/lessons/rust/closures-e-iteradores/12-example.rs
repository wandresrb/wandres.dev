// Estas dos funciones suelen compilar al MISMO codigo maquina:
fn imperativa(v: &[i32]) -> i32 {
    let mut s = 0;
    for &x in v { if x > 0 { s += x; } }
    s
}
fn funcional(v: &[i32]) -> i32 {
    v.iter().filter(|&&x| x > 0).sum()
}
