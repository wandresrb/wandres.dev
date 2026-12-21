let tx = conn.transaction()?;
{
    let mut st = tx.prepare("INSERT INTO evento (...) VALUES (?1, ?2, ?3)")?;
    for e in eventos { st.execute((...))?; }
}
tx.commit()?;
