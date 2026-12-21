for i in stride(from: 0, to: 10, by: 2)      { print(i) }   // 0,2,4,6,8
for i in stride(from: 0, through: 10, by: 2) { print(i) }   // 0,2,4,6,8,10
for i in stride(from: 10, through: 0, by: -2){ print(i) }   // 10,8,6,4,2,0
for x in stride(from: 0.0, to: 1.0, by: 0.25){ print(x) }   // 0.0,0.25,0.5,0.75

for n in (1...5).reversed() { print(n) }                    // 5,4,3,2,1
