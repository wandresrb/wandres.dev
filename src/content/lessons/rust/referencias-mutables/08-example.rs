let inmutable = String::from("fija");
// let r = &mut inmutable;  // ERROR E0596: no puedes prestar `inmutable` como mutable

let mut variable = String::from("cambiable");
let r = &mut variable;      // OK: el dueño es `mut`
r.push('!');
