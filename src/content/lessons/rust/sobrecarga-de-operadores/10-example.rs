use std::ops::Index;

struct Semana { dias: [String; 7] }

impl Index<usize> for Semana {
    type Output = String;
    fn index(&self, i: usize) -> &String {
        &self.dias[i]
    }
}
// semana[0] es *semana.index(0)
