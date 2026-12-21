// x guarda la parte alta, y el residuo. El valor es x + y.
alias ds = vec2f;

fn ds_desde(a: f32) -> ds { return ds(a, 0.0); }
fn ds_valor(a: ds) -> f32 { return a.x + a.y; }

fn ds_suma(a: ds, b: ds) -> ds {
  let t1 = a.x + b.x;
  let e  = t1 - a.x;
  let t2 = ((b.x - e) + (a.x - (t1 - e))) + a.y + b.y;
  let hi = t1 + t2;
  return ds(hi, t2 - (hi - t1));
}

fn ds_resta(a: ds, b: ds) -> ds { return ds_suma(a, ds(-b.x, -b.y)); }
