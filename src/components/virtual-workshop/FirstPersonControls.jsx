import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * First-Person Virtual Walkthrough controls supporting:
 * - WASD / Arrow keys on desktop
 * - Click-drag mouse look (works universally without forcing pointer lock)
 * - Optional Pointer Lock on desktop when requested
 * - On-screen touch virtual movement input for mobile/tablet
 * - AABB collision detection keeping the visitor out of solid walls/rooms
 */
export function FirstPersonControls({ config, obstacles, active, touchInputRef, requestPointerLock }) {
  const { camera, gl } = useThree();
  const keys = useRef({});
  const yaw = useRef(config.walkthroughStart.yaw);
  const pitch = useRef(0);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const moveVec = useRef(new THREE.Vector3());

  useEffect(() => {
    if (!active) return undefined;

    const [sx, sy, sz] = config.walkthroughStart.position;
    camera.position.set(sx, sy, sz);
    yaw.current = config.walkthroughStart.yaw;
    pitch.current = 0;

    const onKeyDown = (e) => {
      keys.current[e.code] = true;
    };
    const onKeyUp = (e) => {
      keys.current[e.code] = false;
    };

    const dom = gl.domElement;
    const onPointerDown = (e) => {
      isDragging.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = () => {
      isDragging.current = false;
    };
    const onMouseMove = (e) => {
      if (document.pointerLockElement === dom) {
        yaw.current -= e.movementX * 0.0024;
        pitch.current = THREE.MathUtils.clamp(
          pitch.current - e.movementY * 0.0024,
          -0.65,
          0.65
        );
      } else if (isDragging.current) {
        const dx = e.clientX - lastMouse.current.x;
        const dy = e.clientY - lastMouse.current.y;
        lastMouse.current = { x: e.clientX, y: e.clientY };
        yaw.current -= dx * 0.004;
        pitch.current = THREE.MathUtils.clamp(pitch.current - dy * 0.004, -0.65, 0.65);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('mousemove', onMouseMove);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('mousemove', onMouseMove);
      if (document.pointerLockElement === dom) {
        document.exitPointerLock?.();
      }
    };
  }, [config, active, camera, gl]);

  useEffect(() => {
    if (active && requestPointerLock && gl.domElement.requestPointerLock) {
      gl.domElement.requestPointerLock();
    }
  }, [active, requestPointerLock, gl]);

  useFrame((_, delta) => {
    if (!active) return;
    const dt = Math.min(delta, 0.05);
    const speed = 11.5 * dt;

    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;

    let fwd = 0;
    let strafe = 0;
    if (keys.current.KeyW || keys.current.ArrowUp) fwd += 1;
    if (keys.current.KeyS || keys.current.ArrowDown) fwd -= 1;
    if (keys.current.KeyD || keys.current.ArrowRight) strafe += 1;
    if (keys.current.KeyA || keys.current.ArrowLeft) strafe -= 1;

    // Mobile virtual touch controls
    if (touchInputRef?.current) {
      fwd += touchInputRef.current.fwd || 0;
      strafe += touchInputRef.current.strafe || 0;
    }

    if (fwd === 0 && strafe === 0) return;

    forwardVec.current.set(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    rightVec.current.set(Math.cos(yaw.current), 0, -Math.sin(yaw.current));
    moveVec.current
      .set(0, 0, 0)
      .addScaledVector(forwardVec.current, fwd)
      .addScaledVector(rightVec.current, strafe);
    if (moveVec.current.lengthSq() > 1) moveVec.current.normalize();
    moveVec.current.multiplyScalar(speed);

    const nextX = THREE.MathUtils.clamp(
      camera.position.x + moveVec.current.x,
      config.bounds.minX,
      config.bounds.maxX
    );
    const nextZ = THREE.MathUtils.clamp(
      camera.position.z + moveVec.current.z,
      config.bounds.minZ,
      config.bounds.maxZ
    );

    // Axis-aligned collision rejection against closed rooms / paint booth
    const hitsObstacle = (x, z) =>
      obstacles.some(
        (box) => x > box.minX - 0.65 && x < box.maxX + 0.65 && z > box.minZ - 0.65 && z < box.maxZ + 0.65
      );

    if (!hitsObstacle(nextX, camera.position.z)) camera.position.x = nextX;
    if (!hitsObstacle(camera.position.x, nextZ)) camera.position.z = nextZ;
    camera.position.y = 1.75;
  });

  return null;
}
