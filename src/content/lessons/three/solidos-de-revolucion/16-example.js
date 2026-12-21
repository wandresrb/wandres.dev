new THREE.CircleGeometry( radius = 1, segments = 32, thetaStart = 0, thetaLength = Math.PI * 2 )
// triangulos = segments;  vertices = segments + 2

new THREE.RingGeometry( innerRadius = 0.5, outerRadius = 1, thetaSegments = 32,
                        phiSegments = 1, thetaStart = 0, thetaLength = Math.PI * 2 )
// triangulos = thetaSegments · phiSegments · 2;  vertices = (thetaSegments+1)·(phiSegments+1)
