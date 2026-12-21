fn procesar<I, T>(entrada: I) -> Vec<String>
where
    I: IntoIterator<Item = T>,
    T: Display + Clone,
{
    entrada.into_iter().map(|x| format!("[{x}]")).collect()
}
