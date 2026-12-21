let mut p = Pila::nueva();
p.apila(1);
p.apila(2);
assert_eq!(p.cima(), Some(&2));
assert_eq!(p.desapila(), Some(2));
assert_eq!(p.largo(), 1);
