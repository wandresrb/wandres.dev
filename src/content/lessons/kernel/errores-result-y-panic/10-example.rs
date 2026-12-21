let mut v = KVec::new();
v.push(dato, GFP_KERNEL)?;              // recibe el flag GFP, devuelve Result
let caja = KBox::new(Estado::new(), GFP_KERNEL)?;   // no hay Box::new infalible
