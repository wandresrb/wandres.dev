fn duplicar(p : ptr<function, f32>) {
  *p = *p * 2.0;
}

fn ejemplo() {
  var x = 3.0;
  duplicar(&x);       // x vale ahora 6.0
}
