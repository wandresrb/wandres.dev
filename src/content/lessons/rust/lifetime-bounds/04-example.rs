// 'a: 'b  =>  la region 'a contiene a 'b  =>  &'a str encaja donde se pide &'b str.
fn elige<'a, 'b>(largo: &'a str, _corto: &'b str) -> &'b str
where
    'a: 'b,                     // 'a sobrevive a 'b: autoriza devolver el largo como corto
{
    largo                       // coercion covariante &'a str -> &'b str
}
