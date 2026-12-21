let r: Result<i32, String> = "x".parse::<i32>()
    .map_err(|e| format!("entrada inválida: {e}"));
