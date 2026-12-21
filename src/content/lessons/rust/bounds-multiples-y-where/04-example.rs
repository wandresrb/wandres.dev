fn describir_impl(x: impl Display + Debug) {
    println!("{x} / {x:?}");
}
