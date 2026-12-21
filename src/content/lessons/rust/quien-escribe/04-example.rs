let mut tabla = HashMap::new();
for p in t.split(' ') {
    *tabla.entry(p.to_string()).or_insert(0) += 1;
}
tabla
