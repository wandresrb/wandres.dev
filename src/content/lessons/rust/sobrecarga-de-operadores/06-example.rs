use std::ops::Mul;

impl Mul<f64> for Vec2 {
    type Output = Vec2;
    fn mul(self, escalar: f64) -> Vec2 {
        Vec2 { x: self.x * escalar, y: self.y * escalar }
    }
}
// ahora Vec2 { x: 1.0, y: 2.0 } * 3.0  ==  Vec2 { x: 3.0, y: 6.0 }
