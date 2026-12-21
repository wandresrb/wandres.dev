fn suma<I>(iter: I) -> i32
where
    I: IntoIterator<Item = i32>,
{
    let mut total = 0;
    for x in iter {
        total += x;
    }
    total
}

assert_eq!(suma(vec![1, 2, 3]), 6);
assert_eq!(suma(1..=4), 10);
