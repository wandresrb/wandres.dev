fn total<I>(it: I) -> u32
where
    I: Iterator<Item = u32>,   // no se pasa Item: se exige que sea u32
{
    let mut acc = 0;
    for x in it { acc += x; }
    acc
}
