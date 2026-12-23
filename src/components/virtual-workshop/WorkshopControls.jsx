import React from 'react';
import { OrbitControls } from '@react-three/drei';

export function WorkshopControls({ controlsRef, enabled }) {
  return (
    <OrbitControls
      ref={controlsRef}
      enabled={enabled}
      enableDamping
      dampingFactor={0.07}
      enablePan
      enableZoom
      enableRotate
      minDistance={10}
      maxDistance={280}
      maxPolarAngle={Math.PI * 0.475}
      minPolarAngle={0.14}
      target={[0, 0, 1]}
    />
  );
}
