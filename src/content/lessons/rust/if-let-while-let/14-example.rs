let mut it = [1, 2, 3].into_iter();
while let Some(x) = it.next() {
    println!("{x}");
}
