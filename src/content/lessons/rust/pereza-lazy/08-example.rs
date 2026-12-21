let mut suma: i64 = 0;
for x in 1..=1_000_000 {
    let y = x * 2;              // lo que hacia map
    if y % 3 == 0 {            // lo que decidia filter
        suma += y;             // lo que acumulaba sum
    }
}
