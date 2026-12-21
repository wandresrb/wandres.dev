let v = vec![1, 2, 3];
for x in v { }              // into_iter: v se consume
// println!("{v:?}");       // ERROR: v fue movida por el for
