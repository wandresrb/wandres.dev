for p in t.split(' ') {
    *tabla.lock().unwrap().entry(p.to_string()).or_insert(0) += 1;
}
