import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Smoothly animates the camera towards a selected zone (or resets to Overview)
 * when in Orbit exploration mode, then hands control smoothly back to the user.
 */
export function WorkshopCamera({ config, targetZone, mode, controlsRef, resetNonce }) {
  const { camera } = useThree();
  const goalPos = useRef(null);
  const goalLook = useRef(null);

  useEffect(() => {
    if (mode !== 'orbit') {
      goalPos.current = null;
      goalLook.current = null;
      return;
    }

    if (targetZone) {
      goalPos.current = new THREE.Vector3(...targetZone.cameraPosition);
      goalLook.current = new THREE.Vector3(...targetZone.cameraTarget);
    } else {
      goalPos.current = new THREE.Vector3(...config.defaultCamera.position);
      goalLook.current = new THREE.Vector3(...config.defaultCamera.target);
    }
  }, [config, targetZone, mode, resetNonce]);

  useFrame((_, delta) => {
    if (mode !== 'orbit' || !goalPos.current || !goalLook.current) return;
    const step = 1 - Math.exp(-5 * Math.min(delta, 0.05));

    camera.position.lerp(goalPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(goalLook.current, step);
      controlsRef.current.update();
    }

    if (camera.position.distanceTo(goalPos.current) < 0.25) {
      goalPos.current = null;
      goalLook.current = null;
    }
  });

  return null;
}
