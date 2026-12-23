import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const NAVY = '#092D63';
const ORANGE = '#F58220';

/**
 * Reusable articulated low-poly person performing live area-specific animations.
 *
 * role:   'worker' (navy uniform + orange safety cap/accent) | 'customer' (casual attire) | 'advisor' (white shirt + navy trousers)
 * action: 'idle' | 'inspect' | 'polish' | 'spray' | 'wrench' | 'wash' | 'seated' | 'handover'
 */
export function AnimatedPerson({
  position = [0, 0, 0],
  rotationY = 0,
  role = 'worker',
  action = 'inspect',
  shirtColor,
  pantsColor,
  skinColor = '#D2A679',
  phase = 0,
}) {
  const groupRef = useRef(null);
  const torsoRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftArmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);

  const torsoCol =
    shirtColor ||
    (role === 'worker' ? NAVY : role === 'advisor' ? '#FFFFFF' : '#3B82F6');
  const legCol = pantsColor || (role === 'worker' ? '#1E293B' : '#334155');
  const isSeated = action === 'seated';

  useFrame((state) => {
    const t = state.clock.elapsedTime + phase;
    if (!torsoRef.current || !rightArmRef.current || !leftArmRef.current) return;

    if (action === 'polish') {
      // Circular buffing motion over glossy vehicle hood
      torsoRef.current.rotation.x = 0.28 + Math.sin(t * 2.2) * 0.05;
      rightArmRef.current.rotation.x = -1.15 + Math.sin(t * 6.5) * 0.22;
      rightArmRef.current.rotation.z = -0.18 + Math.cos(t * 6.5) * 0.22;
      leftArmRef.current.rotation.x = -0.85 + Math.cos(t * 6.5) * 0.14;
    } else if (action === 'spray') {
      // Sweeping paint spray gun strokes side-to-side
      torsoRef.current.rotation.y = Math.sin(t * 1.4) * 0.28;
      rightArmRef.current.rotation.x = -1.25 + Math.sin(t * 2.8) * 0.1;
      rightArmRef.current.rotation.y = Math.sin(t * 2.4) * 0.45;
      leftArmRef.current.rotation.x = -0.35;
    } else if (action === 'wash') {
      // High-pressure foam / steam wand sweeping back and forth
      torsoRef.current.rotation.x = 0.12;
      rightArmRef.current.rotation.x = -1.05 + Math.sin(t * 3.8) * 0.18;
      rightArmRef.current.rotation.y = Math.sin(t * 2.2) * 0.38;
      leftArmRef.current.rotation.x = -0.75 + Math.sin(t * 2.2) * 0.1;
    } else if (action === 'wrench') {
      // Mechanical tightening / inspection bobbing motion
      torsoRef.current.rotation.x = 0.22 + Math.sin(t * 3.0) * 0.08;
      rightArmRef.current.rotation.x = -1.1 + Math.sin(t * 5.2) * 0.25;
      leftArmRef.current.rotation.x = -0.8 + Math.cos(t * 2.6) * 0.12;
    } else if (action === 'inspect') {
      // Holding diagnostic tablet / looking closely at bay
      torsoRef.current.rotation.x = 0.14 + Math.sin(t * 1.2) * 0.04;
      rightArmRef.current.rotation.x = -0.95;
      leftArmRef.current.rotation.x = -0.9;
      torsoRef.current.rotation.y = Math.sin(t * 0.8) * 0.14;
    } else if (action === 'handover') {
      // Friendly gesturing while handing over vehicle keys/folder
      torsoRef.current.rotation.y = Math.sin(t * 1.5) * 0.18;
      rightArmRef.current.rotation.x = -0.65 + Math.sin(t * 2.6) * 0.22;
      leftArmRef.current.rotation.x = -0.35 + Math.cos(t * 2.1) * 0.1;
    } else if (action === 'seated') {
      // Relaxed seated customer subtle head/shoulder sway
      torsoRef.current.rotation.y = Math.sin(t * 0.7) * 0.08;
      rightArmRef.current.rotation.x = -0.5;
      leftArmRef.current.rotation.x = -0.45;
    } else {
      torsoRef.current.rotation.y = Math.sin(t * 0.9) * 0.08;
      rightArmRef.current.rotation.x = Math.sin(t * 1.6) * 0.08;
      leftArmRef.current.rotation.x = -Math.sin(t * 1.6) * 0.08;
    }
  });

  const baseHipY = isSeated ? 0.56 : 0.74;

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      {/* Legs */}
      <group position={[0, baseHipY, 0]}>
        <mesh
          ref={leftLegRef}
          position={[-0.11, isSeated ? -0.1 : -0.37, isSeated ? 0.2 : 0]}
          rotation={[isSeated ? Math.PI / 2 : 0, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.16, 0.72, 0.18]} />
          <meshStandardMaterial color={legCol} roughness={0.85} />
        </mesh>
        <mesh
          ref={rightLegRef}
          position={[0.11, isSeated ? -0.1 : -0.37, isSeated ? 0.2 : 0]}
          rotation={[isSeated ? Math.PI / 2 : 0, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.16, 0.72, 0.18]} />
          <meshStandardMaterial color={legCol} roughness={0.85} />
        </mesh>
      </group>

      {/* Upper body / Torso pivot */}
      <group ref={torsoRef} position={[0, baseHipY + 0.04, 0]}>
        <mesh position={[0, 0.29, 0]} castShadow>
          <boxGeometry args={[0.42, 0.56, 0.24]} />
          <meshStandardMaterial color={torsoCol} roughness={0.7} />
        </mesh>

        {/* Orange safety stripe on GUJAPPA workers */}
        {role === 'worker' && (
          <mesh position={[0, 0.36, 0.125]}>
            <boxGeometry args={[0.38, 0.07, 0.02]} />
            <meshStandardMaterial color={ORANGE} />
          </mesh>
        )}

        {/* Tie / badge accent on service advisors */}
        {role === 'advisor' && (
          <mesh position={[0, 0.34, 0.125]}>
            <boxGeometry args={[0.08, 0.28, 0.02]} />
            <meshStandardMaterial color={NAVY} />
          </mesh>
        )}

        {/* Head */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.65} />
        </mesh>

        {/* Orange cap on technicians */}
        {role === 'worker' && (
          <mesh position={[0, 0.84, 0.01]}>
            <cylinderGeometry args={[0.15, 0.165, 0.08, 12]} />
            <meshStandardMaterial color={ORANGE} roughness={0.5} />
          </mesh>
        )}

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.27, 0.5, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.12, 0.48, 0.13]} />
            <meshStandardMaterial color={torsoCol} roughness={0.7} />
          </mesh>
        </group>

        {/* Right Arm + Task Prop */}
        <group ref={rightArmRef} position={[0.27, 0.5, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.12, 0.48, 0.13]} />
            <meshStandardMaterial color={torsoCol} roughness={0.7} />
          </mesh>

          {/* Diagnostic Tablet */}
          {action === 'inspect' && (
            <mesh position={[-0.08, -0.44, 0.16]} rotation={[-0.4, 0, 0]}>
              <boxGeometry args={[0.24, 0.17, 0.03]} />
              <meshStandardMaterial color="#0F172A" emissive="#38BDF8" emissiveIntensity={0.45} />
            </mesh>
          )}
          {/* Rotary Polisher */}
          {action === 'polish' && (
            <mesh position={[0, -0.48, 0.16]}>
              <cylinderGeometry args={[0.12, 0.12, 0.08, 12]} />
              <meshStandardMaterial color={ORANGE} metalness={0.5} />
            </mesh>
          )}
          {/* Spray Gun / Wash Wand */}
          {(action === 'spray' || action === 'wash') && (
            <mesh position={[0, -0.44, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.03, 0.62, 8]} />
              <meshStandardMaterial color={action === 'spray' ? '#CBD5E1' : ORANGE} metalness={0.7} />
            </mesh>
          )}
          {/* Wrench */}
          {action === 'wrench' && (
            <mesh position={[0, -0.46, 0.15]}>
              <boxGeometry args={[0.05, 0.05, 0.3]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.25} />
            </mesh>
          )}
          {/* Handover Folder */}
          {action === 'handover' && (
            <mesh position={[0, -0.42, 0.14]}>
              <boxGeometry args={[0.18, 0.22, 0.03]} />
              <meshStandardMaterial color={ORANGE} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}

/**
 * Smoothly walking worker or customer patrolling continuously between waypoints
 * (e.g. customers entering through Entry Gate → walking to Lounge or Delivery Area).
 */
export function WalkingPerson({
  from = [0, 0, 0],
  to = [10, 0, 0],
  speed = 1.6,
  role = 'customer',
  shirtColor,
  pantsColor,
  skinColor = '#D2A679',
  phase = 0,
}) {
  const ref = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);

  const torsoCol =
    shirtColor ||
    (role === 'worker' ? NAVY : role === 'advisor' ? '#FFFFFF' : '#2563EB');
  const legCol = pantsColor || (role === 'worker' ? '#1E293B' : '#334155');

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime + phase;
    const dx = to[0] - from[0];
    const dz = to[2] - from[2];
    const dist = Math.max(0.01, Math.hypot(dx, dz));
    const cycle = (t * speed) / dist;
    const seg = cycle % 2;
    const goingForward = seg < 1;
    const u = goingForward ? seg : 2 - seg;
    // Slight smooth ease near endpoints
    const smooth = u * u * (3 - 2 * u);

    ref.current.position.set(
      from[0] + dx * smooth,
      from[1],
      from[2] + dz * smooth
    );
    const angle = Math.atan2(dx, dz);
    ref.current.rotation.y = goingForward ? angle : angle + Math.PI;

    const swing = Math.sin(t * 7.2) * 0.55;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.7;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.7;
  });

  return (
    <group ref={ref} position={from}>
      {/* Legs */}
      <group ref={leftLegRef} position={[-0.11, 0.74, 0]}>
        <mesh position={[0, -0.37, 0]} castShadow>
          <boxGeometry args={[0.16, 0.72, 0.18]} />
          <meshStandardMaterial color={legCol} roughness={0.85} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.11, 0.74, 0]}>
        <mesh position={[0, -0.37, 0]} castShadow>
          <boxGeometry args={[0.16, 0.72, 0.18]} />
          <meshStandardMaterial color={legCol} roughness={0.85} />
        </mesh>
      </group>

      {/* Torso & Head */}
      <mesh position={[0, 1.07, 0]} castShadow>
        <boxGeometry args={[0.42, 0.56, 0.24]} />
        <meshStandardMaterial color={torsoCol} roughness={0.7} />
      </mesh>
      {role === 'worker' && (
        <mesh position={[0, 1.14, 0.125]}>
          <boxGeometry args={[0.38, 0.07, 0.02]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
      )}
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial color={skinColor} roughness={0.65} />
      </mesh>
      {role === 'worker' && (
        <mesh position={[0, 1.62, 0.01]}>
          <cylinderGeometry args={[0.15, 0.165, 0.08, 12]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
      )}

      {/* Arms */}
      <group ref={leftArmRef} position={[-0.27, 1.28, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.12, 0.48, 0.13]} />
          <meshStandardMaterial color={torsoCol} roughness={0.7} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.27, 1.28, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.12, 0.48, 0.13]} />
          <meshStandardMaterial color={torsoCol} roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}
