const D = [...Array(10).keys()]
const tuplas = D.flatMap(a => D.flatMap(b => D.map(c => [a, b, c])))
const canon = (t: number[]) => [...t].sort((x, y) => x - y).join()

tuplas.length                                                        // 1000
tuplas.filter(t => new Set(t).size === 3).length                      //  720
new Set(tuplas.map(canon)).size                                       //  220
new Set(tuplas.filter(t => new Set(t).size === 3).map(canon)).size    //  120
