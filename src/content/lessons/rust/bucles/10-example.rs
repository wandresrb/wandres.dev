let numeros = vec![10, 20, 30];
for n in &numeros {          // n: &i32, presta cada elemento
    println!("{n}");
}
for (i, n) in numeros.iter().enumerate() {
    println!("indice {i} vale {n}");
}
