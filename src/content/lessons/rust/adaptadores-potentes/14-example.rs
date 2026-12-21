let parciales: Vec<i32> = [1, 2, 3, 4]
    .iter()
    .scan(0, |acc, &x| {
        *acc += x;
        Some(*acc)
    })
    .collect();
assert_eq!(parciales, [1, 3, 6, 10]);
