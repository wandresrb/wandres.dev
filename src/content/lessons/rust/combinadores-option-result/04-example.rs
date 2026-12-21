let r: Result<i32, String> = Ok(21);
let d = r.map(|x| x * 2);        // Ok(42)
let e: Result<i32, String> = Err("mal".into());
let f = e.map(|x| x * 2);        // Err("mal"): la función ni se ejecuta
