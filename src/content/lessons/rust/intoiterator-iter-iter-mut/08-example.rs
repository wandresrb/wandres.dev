let v = vec![1, 2, 3];

v.iter();       // Item = &i32     : presta cada elemento en solo lectura
v.iter_mut();   // Item = &mut i32 : presta cada elemento para modificarlo
v.into_iter();  // Item = i32      : entrega cada elemento moviendolo
