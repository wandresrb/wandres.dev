import { Canvas, useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';

function Nudo({ posicion }) {
  const ref = useRef();
  const [activo, setActivo] = useState(false);

  useFrame((estado, dt) => {
    ref.current.rotation.y += dt * (activo ? 3 : 0.5);
  });

  return (
    <mesh
      ref={ref}
      position={posicion}
      onClick={() => setActivo((v) => !v)}
    >
      <torusKnotGeometry args={[0.7, 0.25, 128, 32]} />
      <meshStandardMaterial color={activo ? '#f38ba8' : '#89b4fa'} roughness={0.3} />
    </mesh>
  );
}

export default function Visor() {
  return (
    <Canvas camera={{ position: [0, 0, 4], fov: 50 }}>
      <hemisphereLight args={[0xffffff, 0x223344, 2]} />
      <Nudo posicion={[0, 0, 0]} />
    </Canvas>
  );
}
