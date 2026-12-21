let v = vec![10, 20, 30];
let mut it = v.iter();          // it produce elementos de tipo &i32

assert_eq!(it.next(), Some(&10));
assert_eq!(it.next(), Some(&20));
assert_eq!(it.next(), Some(&30));
assert_eq!(it.next(), None);    // agotado: no quedan valores
assert_eq!(it.next(), None);    // y sigue devolviendo None
