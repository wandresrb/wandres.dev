fn crear() -> Box<dyn std::fmt::Display> {
    Box::new(String::from("un valor cualquiera"))  // el tipo concreto se borra
}
