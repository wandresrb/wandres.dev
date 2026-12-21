fn main() {
    let notas = {
        let mut v = Vec::new();
        v.push(7);
        v.push(4 + 1);
        v.push(9);
        v
    };
    {
        ::std::io::_print(format_args!("{0:?}\n", notas));
    };
}
