struct Envoltorio<T>(T);

impl<T> Envoltorio<T>
where
    T: Display + Clone,
{
    fn mostrar_doble(&self) {
        println!("{} / {}", self.0, self.0.clone());
    }
}
