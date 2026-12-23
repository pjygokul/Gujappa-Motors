import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';

const NAVY = '#092D63';
const ORANGE = '#F58220';

/**
 * Shared sensor-activated double sliding glass door usable along EITHER axis
 * across all GUJAPPA 3D business facilities.
 *
 *   axis = 'z' -> wall runs North–South (leaves slide along ±Z)
 *   axis = 'x' -> wall runs East–West  (leaves slide along ±X)
 *
 * Automatically detects ANY vehicle or person inside `trackerRefs` within
 * `triggerDist`, switches its overhead sensor LED orange → green, slides both
 * glass leaves smoothly open, and closes them once the doorway clears.
 * Also slides open on mouse hover for interactive inspection.
 */
export function AutoGlassDoor({
  position = [0, 0],
  axis = 'z',
  openingWidth = 4.0,
  height = 3.0,
  trackerRefs = [],
  triggerDist = 4.2,
}) {
  const leftLeafRef = useRef(null);
  const rightLeafRef = useRef(null);
  const sensorMatA = useRef(null);
  const sensorMatB = useRef(null);
  const openAmt = useRef(0);
  const [hovered, setHovered] = useState(false);

  const leafW = openingWidth / 2;
  const [px, pz] = position;
  const rotY = axis === 'x' ? 0 : Math.PI / 2;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    let triggered = hovered;

    if (!triggered && trackerRefs.length > 0) {
      for (let i = 0; i < trackerRefs.length; i++) {
        const ref = trackerRefs[i];
        const pos = ref?.current;
        if (!pos) continue;
        const dx = pos.x - px;
        const dz = pos.z - pz;
        if (dx * dx + dz * dz < triggerDist * triggerDist) {
          triggered = true;
          break;
        }
      }
    }

    const target = triggered ? 1 : 0;
    openAmt.current += (target - openAmt.current) * (1 - Math.exp(-5.8 * dt));

    // Local X axis is always along the doorway width after rotation
    const slide = openAmt.current * (leafW - 0.22);
    if (leftLeafRef.current) leftLeafRef.current.position.x = -leafW / 2 - slide;
    if (rightLeafRef.current) rightLeafRef.current.position.x = leafW / 2 + slide;

    const active = openAmt.current > 0.14;
    const hex = active ? '#22C55E' : ORANGE;
    const intensity = active ? 1.85 : 0.7;
    if (sensorMatA.current) {
      sensorMatA.current.color.set(hex);
      sensorMatA.current.emissive.set(hex);
      sensorMatA.current.emissiveIntensity = intensity;
    }
    if (sensorMatB.current) {
      sensorMatB.current.color.set(hex);
      sensorMatB.current.emissive.set(hex);
      sensorMatB.current.emissiveIntensity = intensity;
    }
  });

  return (
    <group
      position={[px, 0, pz]}
      rotation={[0, rotY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHovered(true);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        setHovered(false);
      }}
    >
      {/* Overhead sliding rail header */}
      <mesh position={[0, height + 0.12, 0]} castShadow>
        <boxGeometry args={[openingWidth + 0.5, 0.26, 0.28]} />
        <meshStandardMaterial color={NAVY} metalness={0.55} roughness={0.35} />
      </mesh>

      {/* Motion sensor pods on both sides of the header */}
      <mesh position={[0, height + 0.12, 0.17]}>
        <boxGeometry args={[0.42, 0.13, 0.08]} />
        <meshStandardMaterial ref={sensorMatA} color={ORANGE} emissive={ORANGE} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0, height + 0.12, -0.17]}>
        <boxGeometry args={[0.42, 0.13, 0.08]} />
        <meshStandardMaterial ref={sensorMatB} color={ORANGE} emissive={ORANGE} emissiveIntensity={0.7} />
      </mesh>

      {/* Threshold safety strip marking automated sliding zone */}
      <mesh position={[0, 0.036, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[openingWidth, 0.22]} />
        <meshStandardMaterial color={ORANGE} transparent opacity={0.62} />
      </mesh>

      {/* Left Glass Sliding Leaf */}
      <group ref={leftLeafRef} position={[-leafW / 2, 0, 0]}>
        <mesh position={[0, height / 2, 0]}>
          <boxGeometry args={[leafW - 0.06, height - 0.16, 0.07]} />
          <meshStandardMaterial
            color="#BAE6FD"
            transparent
            opacity={0.38}
            metalness={0.35}
            roughness={0.08}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[leafW, 0.16, 0.12]} />
          <meshStandardMaterial color={NAVY} metalness={0.5} />
        </mesh>
        <mesh position={[0, height - 0.08, 0]}>
          <boxGeometry args={[leafW, 0.14, 0.12]} />
          <meshStandardMaterial color={NAVY} metalness={0.55} />
        </mesh>
        <mesh position={[leafW / 2 - 0.05, height / 2, 0]}>
          <boxGeometry args={[0.09, height, 0.11]} />
          <meshStandardMaterial color={ORANGE} metalness={0.4} />
        </mesh>
      </group>

      {/* Right Glass Sliding Leaf */}
      <group ref={rightLeafRef} position={[leafW / 2, 0, 0]}>
        <mesh position={[0, height / 2, 0]}>
          <boxGeometry args={[leafW - 0.06, height - 0.16, 0.07]} />
          <meshStandardMaterial
            color="#BAE6FD"
            transparent
            opacity={0.38}
            metalness={0.35}
            roughness={0.08}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[leafW, 0.16, 0.12]} />
          <meshStandardMaterial color={NAVY} metalness={0.5} />
        </mesh>
        <mesh position={[0, height - 0.08, 0]}>
          <boxGeometry args={[leafW, 0.14, 0.12]} />
          <meshStandardMaterial color={NAVY} metalness={0.55} />
        </mesh>
        <mesh position={[-leafW / 2 + 0.05, height / 2, 0]}>
          <boxGeometry args={[0.09, height, 0.11]} />
          <meshStandardMaterial color={ORANGE} metalness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Animates a real customer along a multi-step service workflow loop:
 * Drop off vehicle → walk through automated glass door to Billing Office →
 * pay bill / collect keys (animated gesture) → walk back to collect vehicle.
 *
 * Publishes live `{ x, z }` coordinates into `trackerRef` so every
 * AutoGlassDoor along the route opens & closes automatically!
 *
 * waypoints: Array<{ x, z, pause?: number, action?: 'wait' | 'pay' }>
 */
export function TrackedWorkflowCustomer({
  waypoints,
  speed = 2.1,
  shirtColor = '#0EA5E9',
  pantsColor = '#1E293B',
  trackerRef,
  phaseOffset = 0,
}) {
  const groupRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);

  // Build cumulative segment timings once
  const segments = [];
  let totalTime = 0;
  for (let i = 0; i < waypoints.length; i++) {
    const a = waypoints[i];
    const b = waypoints[(i + 1) % waypoints.length];
    if (a.pause && a.pause > 0) {
      segments.push({ type: 'pause', x: a.x, z: a.z, action: a.action || 'wait', start: totalTime, end: totalTime + a.pause });
      totalTime += a.pause;
    }
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.05) {
      const dur = dist / speed;
      segments.push({ type: 'walk', ax: a.x, az: a.z, bx: b.x, bz: b.z, yaw: Math.atan2(dx, dz), start: totalTime, end: totalTime + dur });
      totalTime += dur;
    }
  }

  const clockRef = useRef(phaseOffset * Math.max(totalTime, 1));
  const lastYaw = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current || totalTime <= 0) return;
    const dt = Math.min(delta, 0.05);
    clockRef.current = (clockRef.current + dt) % totalTime;
    const now = clockRef.current;

    let x = waypoints[0].x;
    let z = waypoints[0].z;
    let walking = false;
    let action = 'wait';

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (now >= seg.start && now <= seg.end) {
        if (seg.type === 'pause') {
          x = seg.x;
          z = seg.z;
          action = seg.action;
        } else {
          const u = (now - seg.start) / (seg.end - seg.start);
          x = seg.ax + (seg.bx - seg.ax) * u;
          z = seg.az + (seg.bz - seg.az) * u;
          lastYaw.current = seg.yaw;
          walking = true;
        }
        break;
      }
    }

    groupRef.current.position.set(x, 0, z);
    groupRef.current.rotation.y = lastYaw.current;

    if (trackerRef) {
      trackerRef.current = { x, z };
    }

    if (walking) {
      const swing = Math.sin(now * 7.2) * 0.45;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.8;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.8;
    } else if (action === 'pay') {
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.65;
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -0.85 + Math.sin(now * 4.5) * 0.25;
      }
    } else {
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(now * 2.0) * 0.08;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -Math.sin(now * 2.0) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[waypoints[0].x, 0, waypoints[0].z]}>
      {/* Legs */}
      <group ref={leftLegRef} position={[-0.1, 0.72, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow>
          <boxGeometry args={[0.14, 0.7, 0.14]} />
          <meshStandardMaterial color={pantsColor} roughness={0.85} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.1, 0.72, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow>
          <boxGeometry args={[0.14, 0.7, 0.14]} />
          <meshStandardMaterial color={pantsColor} roughness={0.85} />
        </mesh>
      </group>
      {/* Torso */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[0.38, 0.56, 0.22]} />
        <meshStandardMaterial color={shirtColor} roughness={0.7} />
      </mesh>
      {/* Arms */}
      <group ref={leftArmRef} position={[-0.25, 1.24, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.11, 0.44, 0.11]} />
          <meshStandardMaterial color={shirtColor} roughness={0.7} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.25, 1.24, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.11, 0.44, 0.11]} />
          <meshStandardMaterial color={shirtColor} roughness={0.7} />
        </mesh>
      </group>
      {/* Head */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshStandardMaterial color="#E5B89B" roughness={0.65} />
      </mesh>
    </group>
  );
}

/**
 * Animates a real vehicle gliding in & out through an automated glass bay door,
 * publishing its live `{ x, z }` coordinates into `trackerRef` every frame.
 */
export function TrackedBayVehicle({
  start,
  end,
  rotationY = 0,
  rampLift = 0,
  axis = 'x',
  cycleSeconds = 20,
  phaseOffset = 0,
  trackerRef,
  children,
}) {
  const ref = useRef(null);
  const clockRef = useRef(phaseOffset * cycleSeconds);

  useFrame((_, delta) => {
    if (!ref.current) return;
    clockRef.current = (clockRef.current + Math.min(delta, 0.05)) % cycleSeconds;
    const p = clockRef.current / cycleSeconds;

    let t = 0;
    if (p < 0.12) t = 0;
    else if (p < 0.36) {
      const u = (p - 0.12) / 0.24;
      t = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    } else if (p < 0.68) t = 1;
    else if (p < 0.92) {
      const u = (p - 0.68) / 0.24;
      t = 1 - (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
    } else t = 0;

    const x = start[0] + (end[0] - start[0]) * t;
    const z = start[1] + (end[1] - start[1]) * t;

    let y = 0;
    if (rampLift > 0) {
      const distEnd = axis === 'x' ? Math.abs(x - end[0]) : Math.abs(z - end[1]);
      if (distEnd <= 2.4) y = rampLift;
      else if (distEnd < 3.4) y = rampLift * (1 - (distEnd - 2.4));
    }

    ref.current.position.set(x, y, z);
    ref.current.rotation.y = rotationY;
    if (trackerRef) {
      trackerRef.current = { x, z };
    }
  });

  return (
    <group ref={ref} position={[start[0], 0, start[1]]} rotation={[0, rotationY, 0]}>
      {children}
    </group>
  );
}

/** Smooth polyline interpolation helper (returns { x, z, yaw }). */
function samplePolyline(pts, u) {
  if (!pts || pts.length === 0) return { x: 0, z: 0, yaw: 0 };
  if (pts.length === 1) return { x: pts[0][0], z: pts[0][1], yaw: 0 };
  const clamped = Math.max(0, Math.min(1, u));
  let total = 0;
  const lens = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    lens.push(d);
    total += d;
  }
  if (total < 0.001) return { x: pts[0][0], z: pts[0][1], yaw: 0 };
  let target = clamped * total;
  for (let i = 0; i < lens.length; i++) {
    if (target <= lens[i] || i === lens.length - 1) {
      const f = lens[i] > 0.001 ? target / lens[i] : 0;
      const ax = pts[i][0];
      const az = pts[i][1];
      const bx = pts[i + 1][0];
      const bz = pts[i + 1][1];
      return {
        x: ax + (bx - ax) * f,
        z: az + (bz - az) * f,
        yaw: Math.atan2(bx - ax, bz - az),
      };
    }
    target -= lens[i];
  }
  const last = pts[pts.length - 1];
  return { x: last[0], z: last[1], yaw: 0 };
}

const STAGE_LABELS = {
  entry: { code: '01', text: 'Customer Entry', bg: '#092D63' },
  discuss: { code: '02', text: 'Discuss Needs', bg: '#7C3AED' },
  inspect: { code: '03', text: 'Vehicle Inspection', bg: '#0284C7' },
  service: { code: '04', text: 'Servicing Vehicle', bg: '#0D9488' },
  pay: { code: '05', text: 'Paying Bill', bg: '#F58220' },
  delivery: { code: '06', text: 'Delivery Handover', bg: '#16A34A' },
  exit: { code: '07', text: 'Exiting', bg: '#334155' },
};

/** Mini reusable low-poly figure (advisor or customer) with animatable limbs. */
function CyclePerson({ groupRef, leftLegRef, rightLegRef, leftArmRef, rightArmRef, shirtColor, pantsColor, hasCap = false, visible = true }) {
  return (
    <group ref={groupRef} visible={visible}>
      <group ref={leftLegRef} position={[-0.1, 0.72, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow>
          <boxGeometry args={[0.14, 0.7, 0.14]} />
          <meshStandardMaterial color={pantsColor} roughness={0.85} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.1, 0.72, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow>
          <boxGeometry args={[0.14, 0.7, 0.14]} />
          <meshStandardMaterial color={pantsColor} roughness={0.85} />
        </mesh>
      </group>
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[0.38, 0.56, 0.22]} />
        <meshStandardMaterial color={shirtColor} roughness={0.7} />
      </mesh>
      <group ref={leftArmRef} position={[-0.25, 1.24, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.11, 0.44, 0.11]} />
          <meshStandardMaterial color={shirtColor} roughness={0.7} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.25, 1.24, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.11, 0.44, 0.11]} />
          <meshStandardMaterial color={shirtColor} roughness={0.7} />
        </mesh>
      </group>
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshStandardMaterial color="#E5B89B" roughness={0.65} />
      </mesh>
      {hasCap && (
        <mesh position={[0, 1.62, 0]}>
          <cylinderGeometry args={[0.155, 0.165, 0.08, 12]} />
          <meshStandardMaterial color={NAVY} roughness={0.5} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Synchronized 7-Stage Real-World Automotive Business Cycle on ONE master clock:
 *   01 ENTRY              (0.00–0.12): Vehicle drives in through auto doors to intake bay
 *   02 DISCUSS NEEDS      (0.12–0.25): Customer explains complaints/needs to Service Advisor
 *   03 VEHICLE INSPECTION (0.25–0.37): Service Advisor inspects vehicle; customer walks to Lounge
 *   04 SERVICING VEHICLE  (0.37–0.57): Vehicle serviced on bay/lift; customer waits in Lounge
 *   05 PAYING BILL        (0.57–0.72): Customer walks through Office glass door & pays bill
 *   06 DELIVERY HANDOVER  (0.72–0.87): Finished vehicle moves to Delivery; key handover
 *   07 EXITING            (0.87–1.00): Customer gets in & drives cleanly out onto the road
 *
 * Updates `carRef` and `customerRef` every frame so every AutoGlassDoor opens
 * & closes automatically from real proximity!
 */
export function BusinessServiceCycle({
  serviceName = '',
  carEntryPath,
  carDeliveryPath,
  carExitPath,
  carLiftHeight = 0,
  customerToLoungePath,
  loungeToOfficePath,
  customerToOfficePath,
  customerToDeliveryPath,
  advisorIntakePos,
  shirtColor = '#F47700',
  pantsColor = '#1E293B',
  cycleSeconds = 48,
  phaseOffset = 0,
  carRef,
  customerRef,
  showStageBadge = true,
  children,
}) {
  const carGroupRef = useRef(null);
  const custGroupRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);

  const advGroupRef = useRef(null);
  const advLeftArmRef = useRef(null);
  const advRightArmRef = useRef(null);

  const badgeTargetRef = useRef(null);
  const clockRef = useRef(phaseOffset * cycleSeconds);
  const lastStageRef = useRef('entry');
  const [stage, setStage] = useState('entry');

  const toLounge = customerToLoungePath || customerToOfficePath;
  const toOffice = loungeToOfficePath || [toLounge[toLounge.length - 1]];
  const bayPos = carEntryPath[carEntryPath.length - 1];
  const intakeCust = toLounge[0];
  const advHome = advisorIntakePos || [intakeCust[0] + 1.3, intakeCust[1]];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clockRef.current = (clockRef.current + dt) % cycleSeconds;
    const p = clockRef.current / cycleSeconds;
    const now = clockRef.current;

    let currentStage = 'entry';
    let carPose = samplePolyline(carEntryPath, 0);
    let carY = 0;
    let custVisible = false;
    let custPose = { x: intakeCust[0], z: intakeCust[1], yaw: 0 };
    let walking = false;
    let gesturing = false;
    let seated = false;

    let advX = advHome[0];
    let advZ = advHome[1];
    let advYaw = Math.atan2(intakeCust[0] - advHome[0], intakeCust[1] - advHome[1]);
    let advAction = 'idle';

    if (p < 0.12) {
      // 01: Customer Entry (drives from road → bay)
      currentStage = 'entry';
      const u = p / 0.12;
      const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      carPose = samplePolyline(carEntryPath, ease);
      if (customerRef) customerRef.current = null;
      advAction = 'wave';
    } else if (p < 0.25) {
      // 02: Discuss Needs / Complaints with Service Advisor right beside the car
      currentStage = 'discuss';
      carPose = samplePolyline(carEntryPath, 1);
      custVisible = true;
      custPose = {
        x: intakeCust[0],
        z: intakeCust[1],
        yaw: Math.atan2(advHome[0] - intakeCust[0], advHome[1] - intakeCust[1]),
      };
      gesturing = true;
      advAction = 'talk';
    } else if (p < 0.37) {
      // 03: Service Advisor inspects the vehicle while customer walks to Customer Lounge
      currentStage = 'inspect';
      carPose = samplePolyline(carEntryPath, 1);
      custVisible = true;
      const u = (p - 0.25) / 0.12;
      custPose = samplePolyline(toLounge, Math.min(1, u / 0.92));
      walking = u < 0.92;
      // Advisor walks gently along the side of the parked vehicle inspecting it
      const sweep = Math.sin(u * Math.PI);
      advX = bayPos[0] + (advHome[0] - bayPos[0]) * 0.55;
      advZ = advHome[1] - sweep * 1.4;
      advYaw = Math.atan2(bayPos[0] - advX, bayPos[1] - advZ);
      advAction = 'inspect';
    } else if (p < 0.57) {
      // 04: Vehicle is serviced (lift rises gently); customer waits seated in Customer Lounge
      currentStage = 'service';
      carPose = samplePolyline(carEntryPath, 1);
      const u = (p - 0.37) / 0.20;
      if (carLiftHeight > 0) {
        carY = u < 0.2 ? carLiftHeight * (u / 0.2) : u > 0.8 ? carLiftHeight * ((1 - u) / 0.2) : carLiftHeight;
      }
      custVisible = true;
      const loungePt = toLounge[toLounge.length - 1];
      custPose = { x: loungePt[0], z: loungePt[1], yaw: 0 };
      seated = true;
      advAction = 'inspect';
    } else if (p < 0.72) {
      // 05: Customer walks from Lounge → Office Billing Counter & pays bill
      currentStage = 'pay';
      carPose = samplePolyline(carEntryPath, 1);
      custVisible = true;
      const u = (p - 0.57) / 0.15;
      if (u < 0.5 && toOffice.length > 1) {
        custPose = samplePolyline(toOffice, u / 0.5);
        walking = true;
      } else {
        custPose = samplePolyline(toOffice, 1);
        gesturing = true;
      }
      advAction = 'idle';
    } else if (p < 0.87) {
      // 06: Car rolls to Delivery Area; customer walks out for key handover
      currentStage = 'delivery';
      const u = (p - 0.72) / 0.15;
      const carEase = Math.min(1, u / 0.6);
      carPose = samplePolyline(
        carDeliveryPath,
        carEase < 0.5 ? 2 * carEase * carEase : 1 - Math.pow(-2 * carEase + 2, 2) / 2
      );
      custVisible = true;
      if (u < 0.76) {
        custPose = samplePolyline(customerToDeliveryPath, u / 0.76);
        walking = true;
      } else {
        custPose = samplePolyline(customerToDeliveryPath, 1);
        gesturing = true;
      }
      advAction = 'wave';
    } else {
      // 07: Customer gets in & drives cleanly out onto the road
      currentStage = 'exit';
      const u = (p - 0.87) / 0.13;
      const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      carPose = samplePolyline(carExitPath, ease);
      if (customerRef) customerRef.current = null;
      advAction = 'wave';
    }

    if (carGroupRef.current) {
      carGroupRef.current.position.set(carPose.x, carY, carPose.z);
      carGroupRef.current.rotation.y = carPose.yaw;
    }
    if (carRef) {
      carRef.current = { x: carPose.x, z: carPose.z };
    }

    if (custGroupRef.current) {
      custGroupRef.current.visible = custVisible;
      if (custVisible) {
        custGroupRef.current.position.set(custPose.x, seated ? -0.18 : 0, custPose.z);
        custGroupRef.current.rotation.y = custPose.yaw;
        if (customerRef) customerRef.current = { x: custPose.x, z: custPose.z };

        if (walking) {
          const swing = Math.sin(now * 7.2) * 0.45;
          if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
          if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
          if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.8;
          if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.8;
        } else if (seated) {
          if (leftLegRef.current) leftLegRef.current.rotation.x = -1.25;
          if (rightLegRef.current) rightLegRef.current.rotation.x = -1.25;
          if (leftArmRef.current) leftArmRef.current.rotation.x = -0.35;
          if (rightArmRef.current) rightArmRef.current.rotation.x = -0.35;
        } else if (gesturing) {
          if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
          if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
          if (leftArmRef.current) leftArmRef.current.rotation.x = -0.65;
          if (rightArmRef.current) {
            rightArmRef.current.rotation.x = -0.9 + Math.sin(now * 4.6) * 0.28;
          }
        } else {
          if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
          if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
          if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(now * 2.0) * 0.08;
          if (rightArmRef.current) rightArmRef.current.rotation.x = -Math.sin(now * 2.0) * 0.08;
        }
      }
    }

    if (advGroupRef.current) {
      advGroupRef.current.position.set(advX, 0, advZ);
      advGroupRef.current.rotation.y = advYaw;
      if (advAction === 'talk') {
        if (advLeftArmRef.current) advLeftArmRef.current.rotation.x = -0.5 + Math.sin(now * 3.8) * 0.22;
        if (advRightArmRef.current) advRightArmRef.current.rotation.x = -0.75 + Math.cos(now * 3.8) * 0.25;
      } else if (advAction === 'inspect') {
        if (advLeftArmRef.current) advLeftArmRef.current.rotation.x = -0.4;
        if (advRightArmRef.current) advRightArmRef.current.rotation.x = -0.95 + Math.sin(now * 3.2) * 0.2;
      } else if (advAction === 'wave') {
        if (advLeftArmRef.current) advLeftArmRef.current.rotation.x = 0;
        if (advRightArmRef.current) advRightArmRef.current.rotation.x = -1.6 + Math.sin(now * 5.0) * 0.25;
      } else {
        if (advLeftArmRef.current) advLeftArmRef.current.rotation.x = Math.sin(now * 1.8) * 0.06;
        if (advRightArmRef.current) advRightArmRef.current.rotation.x = -Math.sin(now * 1.8) * 0.06;
      }
    }

    if (badgeTargetRef.current) {
      const bx = custVisible ? custPose.x : carPose.x;
      const bz = custVisible ? custPose.z : carPose.z;
      const by = custVisible ? (seated ? 2.05 : 2.28) : 1.9 + carY;
      badgeTargetRef.current.position.set(bx, by, bz);
    }

    if (currentStage !== lastStageRef.current) {
      lastStageRef.current = currentStage;
      setStage(currentStage);
    }
  });

  const badge = STAGE_LABELS[stage] || STAGE_LABELS.entry;

  return (
    <group>
      {/* Cycle Vehicle */}
      <group ref={carGroupRef} position={[carEntryPath[0][0], 0, carEntryPath[0][1]]}>
        {children}
      </group>

      {/* Dedicated Service Advisor greeting customer, inspecting vehicle & guiding handover */}
      <CyclePerson
        groupRef={advGroupRef}
        leftArmRef={advLeftArmRef}
        rightArmRef={advRightArmRef}
        shirtColor="#FFFFFF"
        pantsColor="#092D63"
        hasCap
      />

      {/* Cycle Customer */}
      <CyclePerson
        groupRef={custGroupRef}
        leftLegRef={leftLegRef}
        rightLegRef={rightLegRef}
        leftArmRef={leftArmRef}
        rightArmRef={rightArmRef}
        shirtColor={shirtColor}
        pantsColor={pantsColor}
        visible={false}
      />

      {/* Live mini stage pill tracking active cycle actor (hidden on Master Map) */}
      {showStageBadge && (
        <group ref={badgeTargetRef} position={[carEntryPath[0][0], 1.9, carEntryPath[0][1]]}>
          <Html center distanceFactor={36} zIndexRange={[8, 0]}>
            <div
              className="pointer-events-none flex items-center gap-1 whitespace-nowrap rounded-full border border-white/80 px-2 py-0.5 font-heading text-[8px] font-bold uppercase tracking-[0.08em] text-white shadow-md"
              style={{ backgroundColor: badge.bg }}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              <span>
                {serviceName ? `${serviceName} · ` : `${badge.code} · `}
                {badge.text}
              </span>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}

/**
 * Lightweight synchronized customer actor representing ONE specific service
 * (A/C, Electrical, Tin & Painting, Insurance, Extra Fittings, Leather, Wash,
 * Wheel Balancing, Tyres, etc.) cycling through:
 *   Discuss → Wait in Lounge → Pay Bill at Office → Handover at Bay.
 *
 * Publishes live `{ x, z }` into `trackerRef` so AutoGlassDoors open smoothly!
 */
export function ServiceCustomerFlow({
  serviceName,
  badgeColor = '#092D63',
  shirtColor = '#2563EB',
  pantsColor = '#1E293B',
  bayPos,
  toLoungePath,
  toOfficePath,
  toBayPath,
  cycleSeconds = 42,
  phaseOffset = 0,
  trackerRef,
  showBadge = true,
}) {
  const groupRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const badgeTargetRef = useRef(null);
  const clockRef = useRef(phaseOffset * cycleSeconds);
  const lastStageRef = useRef('discuss');
  const [stageText, setStageText] = useState('Discuss');

  const loungeEnd = toLoungePath[toLoungePath.length - 1];
  const officeEnd = toOfficePath[toOfficePath.length - 1];

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    clockRef.current = (clockRef.current + dt) % cycleSeconds;
    const p = clockRef.current / cycleSeconds;
    const now = clockRef.current;

    let pose = { x: bayPos[0], z: bayPos[1], yaw: 0 };
    let walking = false;
    let gesturing = false;
    let seated = false;
    let label = 'Discuss';

    if (p < 0.14) {
      // Discuss service requirement / complaint at bay
      pose = { x: bayPos[0], z: bayPos[1], yaw: 0 };
      gesturing = true;
      label = 'Discuss';
    } else if (p < 0.32) {
      // Walk to Customer Lounge
      const u = (p - 0.14) / 0.18;
      pose = samplePolyline(toLoungePath, u);
      walking = true;
      label = 'To Lounge';
    } else if (p < 0.56) {
      // Wait seated comfortably in Lounge
      pose = { x: loungeEnd[0], z: loungeEnd[1], yaw: 0 };
      seated = true;
      label = 'In Lounge';
    } else if (p < 0.70) {
      // Walk to Office Billing Counter
      const u = (p - 0.56) / 0.14;
      pose = samplePolyline(toOfficePath, u);
      walking = true;
      label = 'To Billing';
    } else if (p < 0.82) {
      // Pay bill at Office Counter
      pose = { x: officeEnd[0], z: officeEnd[1], yaw: 0 };
      gesturing = true;
      label = 'Pay Bill';
    } else if (p < 0.94) {
      // Return to vehicle bay for handover
      const u = (p - 0.82) / 0.12;
      pose = samplePolyline(toBayPath, u);
      walking = true;
      label = 'Delivery';
    } else {
      // Final handover & exit
      pose = { x: bayPos[0], z: bayPos[1], yaw: Math.PI };
      gesturing = true;
      label = 'Handover';
    }

    groupRef.current.position.set(pose.x, seated ? -0.18 : 0, pose.z);
    groupRef.current.rotation.y = pose.yaw;
    if (trackerRef) trackerRef.current = { x: pose.x, z: pose.z };

    if (walking) {
      const swing = Math.sin(now * 7.2) * 0.44;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.8;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.8;
    } else if (seated) {
      if (leftLegRef.current) leftLegRef.current.rotation.x = -1.25;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -1.25;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.35;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.35;
    } else if (gesturing) {
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.58;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.85 + Math.sin(now * 4.4) * 0.25;
    }

    if (badgeTargetRef.current) {
      badgeTargetRef.current.position.set(pose.x, seated ? 2.02 : 2.22, pose.z);
    }
    if (label !== lastStageRef.current) {
      lastStageRef.current = label;
      setStageText(label);
    }
  });

  return (
    <group>
      <CyclePerson
        groupRef={groupRef}
        leftLegRef={leftLegRef}
        rightLegRef={rightLegRef}
        leftArmRef={leftArmRef}
        rightArmRef={rightArmRef}
        shirtColor={shirtColor}
        pantsColor={pantsColor}
      />
      {showBadge && (
        <group ref={badgeTargetRef} position={[bayPos[0], 2.22, bayPos[1]]}>
          <Html center distanceFactor={34} zIndexRange={[7, 0]}>
            <div
              className="pointer-events-none whitespace-nowrap rounded-full border border-white/75 px-1.5 py-0.5 font-heading text-[7.5px] font-bold uppercase tracking-[0.06em] text-white shadow"
              style={{ backgroundColor: badgeColor }}
            >
              {serviceName} · {stageText}
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}

/**
 * Reusable architectural roof deck with Navy fascia trim, subtle Orange brand
 * stripe, skylight strips, and steel purlins. Toggled via the toolbar "Roof" button.
 */
export function ArchitecturalRoof({ position = [0, 4.2, 0], size = [16, 12], opacity = 0.62 }) {
  const [w, d] = size;
  const beamCount = Math.max(2, Math.floor(w / 6));
  return (
    <group position={position}>
      {/* Main insulated roof deck */}
      <mesh receiveShadow>
        <boxGeometry args={[w, 0.22, d]} />
        <meshStandardMaterial color="#E2E8F0" transparent opacity={opacity} roughness={0.42} metalness={0.18} />
      </mesh>
      {/* Translucent skylight band */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[w * 0.72, 0.24, Math.min(2.2, d * 0.22)]} />
        <meshStandardMaterial color="#BAE6FD" transparent opacity={0.42} roughness={0.12} metalness={0.25} />
      </mesh>
      {/* Navy perimeter fascia */}
      <mesh position={[0, 0.02, d / 2]}>
        <boxGeometry args={[w + 0.2, 0.34, 0.24]} />
        <meshStandardMaterial color={NAVY} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.02, -d / 2]}>
        <boxGeometry args={[w + 0.2, 0.34, 0.24]} />
        <meshStandardMaterial color={NAVY} metalness={0.45} />
      </mesh>
      <mesh position={[-w / 2, 0.02, 0]}>
        <boxGeometry args={[0.24, 0.34, d + 0.2]} />
        <meshStandardMaterial color={NAVY} metalness={0.45} />
      </mesh>
      <mesh position={[w / 2, 0.02, 0]}>
        <boxGeometry args={[0.24, 0.34, d + 0.2]} />
        <meshStandardMaterial color={NAVY} metalness={0.45} />
      </mesh>
      {/* Signature orange front accent lip */}
      <mesh position={[0, 0.2, d / 2 + 0.02]}>
        <boxGeometry args={[w + 0.24, 0.12, 0.2]} />
        <meshStandardMaterial color={ORANGE} roughness={0.35} />
      </mesh>
      {/* Underside steel purlins */}
      {Array.from({ length: beamCount }).map((_, idx) => {
        const bx = -w / 2 + ((idx + 0.5) / beamCount) * w;
        return (
          <mesh key={idx} position={[bx, -0.18, 0]}>
            <boxGeometry args={[0.22, 0.22, d - 0.3]} />
            <meshStandardMaterial color={NAVY} metalness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}
