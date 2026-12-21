// error: `$a:expr` no puede ir seguido de otra `expr`
macro_rules! dos_seguidas {
    ($a:expr $b:expr) => { $a + $b };
}
