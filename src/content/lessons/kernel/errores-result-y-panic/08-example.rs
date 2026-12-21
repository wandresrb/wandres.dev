fn a_indice(valor: u64) -> Result<u32> {
    let i: u32 = valor.try_into()?;   // TryFromIntError -> EINVAL, via From
    Ok(i)
}
