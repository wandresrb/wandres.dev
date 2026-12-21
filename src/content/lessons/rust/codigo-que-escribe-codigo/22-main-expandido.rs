fn main() {
    let v = 10;
    let w = {
        let mut v = Vec::new();
        v.push(v);
        v.push(v + 1);
        v
    };
    {
        ::std::io::_print(format_args!("{0:?}\n", w));
    };
}
