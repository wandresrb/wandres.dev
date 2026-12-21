fn f1<F: Fn(&str) -> &str>(_f: F) {}
fn f2<F: for<'a> Fn(&'a str) -> &'a str>(_f: F) {}   // lo que f1 significa de verdad
// f1 y f2 son la MISMA cota; el azucar de elision escribe el for<'a> por ti.
