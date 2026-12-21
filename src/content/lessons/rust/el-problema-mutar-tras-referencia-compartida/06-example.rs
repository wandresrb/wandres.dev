struct Consulta {
    sql: String,
    plan: Option<String>,          // se calcularia una vez y se reutilizaria
}

impl Consulta {
    fn plan(&self) -> &str {
        // if self.plan.is_none() {
        //     self.plan = Some(compilar(&self.sql));   // ERROR: `self` es `&Consulta`
        // }
        self.plan.as_deref().unwrap_or("")
    }
}
