import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Smoothly animates the camera towards a selected zone (or resets to Overview)
 * when in Orbit exploration mode, OR executes smooth drone-like glides & slow
 * orbital drift during Cinematic Mode.
 */
export function WorkshopCamera({
  config,
  targetZone,
  mode,
  controlsRef,
  resetNonce,
  cinematicActive = false,
  cinematicPaused = false,
  cinematicStop = null,
}) {
  const { camera } = useThree();
  const goalPos = useRef(null);
  const goalLook = useRef(null);

  // Cinematic drone glide state
  const startPos = useRef(new THREE.Vector3());
  const startLook = useRef(new THREE.Vector3());
  const stopPos = useRef(new THREE.Vector3());
  const stopLook = useRef(new THREE.Vector3());
  const elapsedRef = useRef(0);
  const tmpPos = useRef(new THREE.Vector3());
  const tmpLook = useRef(new THREE.Vector3());
  const tmpOffset = useRef(new THREE.Vector3());

  // Standard Orbit transitions (zone focus / overview reset)
  useEffect(() => {
    if (mode !== 'orbit' || cinematicActive) {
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
  }, [config, targetZone, mode, resetNonce, cinematicActive]);

  // Capture starting camera & target whenever a new cinematic stop begins
  useEffect(() => {
    if (!cinematicActive || !cinematicStop) return;
    startPos.current.copy(camera.position);
    if (controlsRef.current) {
      startLook.current.copy(controlsRef.current.target);
    } else {
      startLook.current.set(...config.defaultCamera.target);
    }
    stopPos.current.set(...cinematicStop.cameraPosition);
    stopLook.current.set(...cinematicStop.cameraTarget);
    elapsedRef.current = 0;
  }, [cinematicActive, cinematicStop, camera, controlsRef, config]);

  useFrame((_, delta) => {
    if (mode !== 'orbit') return;

    const dt = Math.min(delta, 0.05);

    // 1. Cinematic drone sweep + gentle living orbital drift
    if (cinematicActive && cinematicStop) {
      if (cinematicPaused) return;

      elapsedRef.current += dt * 1000;
      const duration = cinematicStop.durationMs || 4800;
      // Transition takes first ~48% of the shot, remaining time is slow living orbit drift
      const travelMs = Math.min(2400, duration * 0.52);
      const tTravel = Math.min(1, elapsedRef.current / travelMs);
      // Cubic ease-in-out for cinema gimbal smoothness
      const ease =
        tTravel < 0.5
          ? 4 * tTravel * tTravel * tTravel
          : 1 - Math.pow(-2 * tTravel + 2, 3) / 2;

      tmpPos.current.lerpVectors(startPos.current, stopPos.current, ease);
      tmpLook.current.lerpVectors(startLook.current, stopLook.current, ease);

      // Gentle vertical arc when traveling far across the facility so camera clears walls
      const dist = startPos.current.distanceTo(stopPos.current);
      if (dist > 18 && tTravel < 1) {
        const arc = Math.sin(tTravel * Math.PI) * Math.min(16, dist * 0.18);
        tmpPos.current.y += arc;
      }

      // Subtle orbital drift + vertical breathing around cameraTarget
      const driftProgress = Math.min(1, elapsedRef.current / duration);
      const driftAngle = (cinematicStop.driftAngle ?? 0.18) * driftProgress;
      if (Math.abs(driftAngle) > 0.001) {
        tmpOffset.current.copy(tmpPos.current).sub(tmpLook.current);
        const cosA = Math.cos(driftAngle);
        const sinA = Math.sin(driftAngle);
        const rx = tmpOffset.current.x * cosA - tmpOffset.current.z * sinA;
        const rz = tmpOffset.current.x * sinA + tmpOffset.current.z * cosA;
        tmpOffset.current.x = rx;
        tmpOffset.current.z = rz;
        if (cinematicStop.driftLift) {
          tmpOffset.current.y += cinematicStop.driftLift * driftProgress;
        }
        tmpPos.current.copy(tmpLook.current).add(tmpOffset.current);
      }

      camera.position.copy(tmpPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(tmpLook.current);
        controlsRef.current.update();
      } else {
        camera.lookAt(tmpLook.current);
      }
      return;
    }

    // 2. Normal Orbit zone-focus lerp
    if (!goalPos.current || !goalLook.current) return;
    const step = 1 - Math.exp(-5 * dt);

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
