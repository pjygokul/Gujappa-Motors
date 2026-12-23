import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { createAsphaltTexture } from '../../utils/workshopTextures';
import { AlignmentModel } from './AlignmentModel';
import { AccessoriesStudioModel } from './AccessoriesStudioModel';
import { WorkshopModel } from './WorkshopModel';

const NAVY = '#092D63';
const ORANGE = '#F58220';

/**
 * Continuous highway traffic vehicle smoothly gliding end-to-end along the ENTIRE
 * Pudukkottai – Madurai Road: Malaiyeedu Roundabout ↔ Vertical Road ↔ 90° Ram Theatre
 * L-bend curve ↔ Horizontal Road ↔ TVS Roundabout (zero stopping or teleporting!).
 *
 * Exact tangent arc centered at (-20, +20):
 *   Inner lane R = 12.2 -> X = -32.2, Z = +32.2
 *   Outer lane R = 15.8 -> X = -35.8, Z = +35.8
 */
function HighwayTrafficCar({ lane = 'inner', speed = 13.5, color = '#FFFFFF', offset = 0 }) {
  const ref = useRef(null);
  const sRef = useRef(offset);

  const isInner = lane === 'inner'; // Malaiyeedu -> TVS
  const R = isInner ? 12.2 : 15.8;
  const fixedX = isInner ? -32.2 : -35.8;
  const fixedZ = isInner ? 32.2 : 35.8;

  const vLen = 96; // Z: -76 .. +20
  const arcLen = (Math.PI / 2) * R;
  const hLen = 124; // X: -20 .. +104
  const totalLen = vLen + arcLen + hLen;

  useFrame((_, delta) => {
    if (!ref.current) return;
    sRef.current = (sRef.current + Math.min(delta, 0.05) * speed) % totalLen;
    const s = isInner ? sRef.current : totalLen - sRef.current;

    let x = fixedX;
    let z = -76;
    let yaw = isInner ? 0 : Math.PI;

    if (s <= vLen) {
      // Segment 1: Vertical straight road (Malaiyeedu ↔ L-curve)
      x = fixedX;
      z = -76 + s;
      yaw = isInner ? 0 : Math.PI;
    } else if (s <= vLen + arcLen) {
      // Segment 2: Smooth 90° Ram Theatre L-bend curve
      const theta = (s - vLen) / R; // 0 -> π/2
      x = -20 - R * Math.cos(theta);
      z = 20 + R * Math.sin(theta);
      yaw = isInner ? theta : theta + Math.PI;
    } else {
      // Segment 3: Horizontal straight road (L-curve ↔ TVS Roundabout)
      const h = s - vLen - arcLen;
      x = -20 + h;
      z = fixedZ;
      yaw = isInner ? Math.PI / 2 : -Math.PI / 2;
    }

    ref.current.position.set(x, 0.05, z);
    ref.current.rotation.y = yaw;
  });

  return (
    <group ref={ref}>
      <mesh position={[0, 0.34, 0]} castShadow>
        <boxGeometry args={[1.42, 0.48, 3.25]} />
        <meshStandardMaterial color={color} metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.72, -0.15]}>
        <boxGeometry args={[1.18, 0.4, 1.68]} />
        <meshStandardMaterial color="#0F172A" metalness={0.8} roughness={0.15} />
      </mesh>
      {/* Headlights */}
      <mesh position={[-0.45, 0.32, 1.64]}>
        <boxGeometry args={[0.28, 0.14, 0.05]} />
        <meshStandardMaterial color="#FEF9C3" emissive="#FEF08A" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0.45, 0.32, 1.64]}>
        <boxGeometry args={[0.28, 0.14, 0.05]} />
        <meshStandardMaterial color="#FEF9C3" emissive="#FEF08A" emissiveIntensity={1.2} />
      </mesh>
      {/* Tail lamps */}
      <mesh position={[-0.45, 0.34, -1.64]}>
        <boxGeometry args={[0.3, 0.14, 0.05]} />
        <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0.45, 0.34, -1.64]}>
        <boxGeometry args={[0.3, 0.14, 0.05]} />
        <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

/**
 * LIVE, FULLY DETAILED GUJAPPA Master Campus Map:
 * Mounts ALL THREE real 3D architectural facilities (Alignment, Accessories &
 * Nano Ceramic + Car Wash, and Gujappa Motors) directly along the mathematically
 * tangent Pudukkottai – Madurai Road connecting Malaiyeedu Roundabout to TVS Roundabout.
 *
 * Clicking any facility or zone forwards seamlessly into its detailed interactive tour.
 */
export function MasterMapModel({ onSelectFacility }) {
  const [hovered, setHovered] = useState(null);

  const roadV = useMemo(() => createAsphaltTexture(12, 1), []);
  const roadH = useMemo(() => createAsphaltTexture(22, 1), []);

  const noop = () => {};

  const makeHover = (id) => ({
    onPointerOver: (e) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      setHovered(id);
    },
    onPointerOut: () => {
      document.body.style.cursor = 'auto';
      setHovered(null);
    },
  });

  return (
    <group>
      {/* Master Pudukkottai Campus Ground */}
      <mesh position={[28, -0.1, -20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[285, 200]} />
        <meshStandardMaterial color="#E6EDF4" roughness={0.95} />
      </mesh>

      <gridHelper args={[280, 56, '#CBD5E1', '#D9E2EC']} position={[28, -0.05, -20]} />

      {/* ============================================================
          EXACT MATHEMATICALLY TANGENT ROAD NETWORK
          Vertical Road center: X = -34, width 8 (X: -38..-30), Z: -84..+20
          L-Curve center: (-20, +20), innerR = 10, outerR = 18 -> tangent to both roads!
          Horizontal Road center: Z = +34, width 8 (Z: +30..+38), X: -20..+68
      ============================================================ */}
      {/* Extended Vertical Pudukkottai – Madurai Road north to distant Malaiyeedu Roundabout */}
      <mesh position={[-34, 0.01, -32]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[104, 8]} />
        <meshStandardMaterial map={roadV} roughness={0.9} />
      </mesh>

      {/* Smooth 90° L-bend tangent arc */}
      <group position={[-20, 0.01, 20]}>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI]}>
          <ringGeometry args={[10, 18, 36, 1, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#2B3340" roughness={0.92} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI]} position={[0, 0.012, 0]}>
          <ringGeometry args={[13.85, 14.15, 36, 1, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
      </group>

      {/* Horizontal Pudukkottai – Madurai Road (extended East to distant TVS Roundabout) */}
      <mesh position={[44, 0.01, 34]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[128, 8]} />
        <meshStandardMaterial map={roadH} roughness={0.9} />
      </mesh>

      {/* Side approach road branching South at Ram Theatre Bus Stop */}
      <mesh position={[-12, 0.009, 55]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[36, 5.8]} />
        <meshStandardMaterial color="#334155" roughness={0.92} />
      </mesh>

      {/* RAM THEATRE BUS STOP — SOUTH SIDE */}
      <group position={[-12, 0, 41.2]}>
        <mesh position={[-4.5, 0.08, -0.4]} receiveShadow>
          <boxGeometry args={[6.2, 0.16, 2.6]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
        </mesh>
        <mesh position={[-4.5, 1.3, 0.65]} castShadow>
          <boxGeometry args={[5.4, 2.4, 0.18]} />
          <meshStandardMaterial color="#092D63" />
        </mesh>
        <mesh position={[-4.5, 2.55, -0.2]} castShadow>
          <boxGeometry args={[6.0, 0.22, 2.4]} />
          <meshStandardMaterial color="#F58220" />
        </mesh>
        <mesh position={[-4.5, 0.55, 0.1]} castShadow>
          <boxGeometry args={[3.8, 0.14, 0.65]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        <mesh position={[-0.8, 1.6, -0.9]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 3.2, 8]} />
          <meshStandardMaterial color="#092D63" />
        </mesh>
        <mesh position={[-0.8, 3.1, -0.9]}>
          <boxGeometry args={[0.9, 0.55, 0.12]} />
          <meshStandardMaterial color="#F58220" />
        </mesh>
        <Html position={[-4.5, 4.4, -0.2]} center distanceFactor={80} zIndexRange={[10, 0]}>
          <div className="pointer-events-none flex items-center gap-1.5 whitespace-nowrap rounded-md border-2 border-[#F58220] bg-white px-2.5 py-0.5 font-heading text-[9px] font-bold uppercase tracking-[0.06em] text-[#092D63] shadow-lg">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F58220]" />
            <span>Ram Theatre Bus Stop</span>
          </div>
        </Html>
      </group>

      {/* RAM THEATRE BUS STOP — OPPOSITE NORTH SIDE (with breathing space before Gujappa Motors) */}
      <group position={[1.5, 0, 27.6]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.08, -0.4]} receiveShadow>
          <boxGeometry args={[5.8, 0.16, 2.4]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.3, 0.6]} castShadow>
          <boxGeometry args={[5.0, 2.4, 0.18]} />
          <meshStandardMaterial color="#092D63" />
        </mesh>
        <mesh position={[0, 2.55, -0.2]} castShadow>
          <boxGeometry args={[5.6, 0.22, 2.2]} />
          <meshStandardMaterial color="#F58220" />
        </mesh>
        <mesh position={[0, 0.55, 0.1]} castShadow>
          <boxGeometry args={[3.5, 0.14, 0.6]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        <mesh position={[-3.3, 1.6, -0.8]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 3.2, 8]} />
          <meshStandardMaterial color="#092D63" />
        </mesh>
        <mesh position={[-3.3, 3.1, -0.8]}>
          <boxGeometry args={[0.9, 0.55, 0.12]} />
          <meshStandardMaterial color="#F58220" />
        </mesh>
        <Html position={[0, 4.3, 0]} center distanceFactor={80} zIndexRange={[10, 0]}>
          <div className="pointer-events-none flex items-center gap-1.5 whitespace-nowrap rounded-md border-2 border-[#F58220] bg-white px-2.5 py-0.5 font-heading text-[9px] font-bold uppercase tracking-[0.06em] text-[#092D63] shadow-lg">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F58220]" />
            <span>Ram Theatre Bus Stop</span>
          </div>
        </Html>
      </group>

      {/* West side road extension passing below Car Wash Wing */}
      <mesh position={[-52, 0.008, 34]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 5.4]} />
        <meshStandardMaterial color="#334155" roughness={0.92} />
      </mesh>

      {/* MALAIYEEDU ROUNDABOUT (Positioned authentically farther North of Wheel Alignment) */}
      <group position={[-34, 0.02, -84]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[7.4, 32]} />
          <meshStandardMaterial color="#2B3340" roughness={0.9} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <circleGeometry args={[2.8, 24]} />
          <meshStandardMaterial color="#2E6B46" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[2.95, 2.95, 0.24, 24]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
        <mesh position={[-11, 0, -2]} rotation={[-Math.PI / 2, 0, 0.14]}>
          <planeGeometry args={[12, 4.8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[11, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0.34]}>
          <planeGeometry args={[12, 4.8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <Html position={[14, 2.8, 0]} center distanceFactor={80} zIndexRange={[10, 0]}>
          <div className="pointer-events-none whitespace-nowrap rounded-md border border-slate-300 bg-white/95 px-2.5 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.06em] text-[#092D63] shadow">
            Malaiyeedu Roundabout
          </div>
        </Html>
      </group>

      {/* TVS ROUNDABOUT (Positioned authentically farther East of Gujappa Motors) */}
      <group position={[112, 0.02, 34]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[8.0, 32]} />
          <meshStandardMaterial color="#2B3340" roughness={0.9} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <circleGeometry args={[2.9, 24]} />
          <meshStandardMaterial color="#2E6B46" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[3.05, 3.05, 0.24, 24]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
        <mesh position={[0, 0, -13]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[14, 5.4]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0, 0, 12]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[12, 5.4]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[12, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 5.8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <Html position={[0, 2.8, 12.5]} center distanceFactor={80} zIndexRange={[10, 0]}>
          <div className="pointer-events-none whitespace-nowrap rounded-md border border-slate-300 bg-white/95 px-2.5 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.06em] text-[#092D63] shadow">
            TVS Roundabout
          </div>
        </Html>
      </group>

      {/* Road Labels */}
      <Html position={[-34, 1.4, -12]} center distanceFactor={85} zIndexRange={[10, 0]}>
        <div className="pointer-events-none whitespace-nowrap rounded bg-[#1E293B]/85 px-2 py-0.5 font-heading text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
          Pudukkottai – Madurai Road
        </div>
      </Html>
      <Html position={[22, 1.4, 40]} center distanceFactor={85} zIndexRange={[10, 0]}>
        <div className="pointer-events-none whitespace-nowrap rounded bg-[#1E293B]/85 px-2 py-0.5 font-heading text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
          Pudukkottai – Madurai Road
        </div>
      </Html>

      {/* Live Continuous Highway Traffic Flowing Smoothly Around the Ram Theatre L-Bend */}
      <HighwayTrafficCar lane="inner" speed={14.0} color="#FFFFFF" offset={12} />
      <HighwayTrafficCar lane="inner" speed={14.0} color="#CBD5E1" offset={92} />
      <HighwayTrafficCar lane="inner" speed={14.0} color="#092D63" offset={172} />
      <HighwayTrafficCar lane="outer" speed={13.0} color="#F58220" offset={32} />
      <HighwayTrafficCar lane="outer" speed={13.0} color="#E2E8F0" offset={114} />
      <HighwayTrafficCar lane="outer" speed={13.0} color="#1E293B" offset={196} />

      {/* ============================================================
          LIVE DETAILED UNIT 1: GUJAPPA WHEEL ALIGNMENT
      ============================================================ */}
      <group
        position={[-56.5, 0, -25]}
        scale={0.82}
        onClick={(e) => {
          e.stopPropagation();
          onSelectFacility('alignment');
        }}
        {...makeHover('alignment')}
      >
        <AlignmentModel
          embedded
          selectedZoneId={null}
          hoveredZoneId={hovered === 'alignment' ? 'alignment-bay-1' : null}
          onSelectZone={() => onSelectFacility('alignment')}
          onHoverZone={noop}
        />
        <Html position={[0, 8.6, -2]} center distanceFactor={72} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={() => onSelectFacility('alignment')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.07em] shadow-xl transition-all ${
              hovered === 'alignment'
                ? 'scale-110 border-white bg-[#F58220] text-white'
                : 'border-[#F58220] bg-[#092D63] text-white hover:bg-[#F58220]'
            }`}
          >
            <span className="rounded-full bg-[#F58220] px-1.5 py-0.5 text-[8px]">03</span>
            <span>Gujappa Alignment →</span>
          </button>
        </Html>
      </group>

      {/* ============================================================
          LIVE DETAILED UNIT 2: ACCESSORIES, NANO CERAMIC & CAR WASH
      ============================================================ */}
      <group
        position={[-56.5, 0, 12]}
        scale={0.72}
        onClick={(e) => {
          e.stopPropagation();
          onSelectFacility('accessories-ceramic');
        }}
        {...makeHover('accessories-ceramic')}
      >
        <AccessoriesStudioModel
          embedded
          selectedZoneId={null}
          hoveredZoneId={hovered === 'accessories-ceramic' ? 'ceramic-polishing-2' : null}
          onSelectZone={() => onSelectFacility('accessories-ceramic')}
          onHoverZone={noop}
        />
        <Html position={[-1, 9.8, 0]} center distanceFactor={78} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={() => onSelectFacility('accessories-ceramic')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.07em] shadow-xl transition-all ${
              hovered === 'accessories-ceramic'
                ? 'scale-110 border-white bg-[#F58220] text-white'
                : 'border-[#F58220] bg-[#092D63] text-white hover:bg-[#F58220]'
            }`}
          >
            <span className="rounded-full bg-[#F58220] px-1.5 py-0.5 text-[8px]">01 &amp; 04</span>
            <span>Accessories &amp; Nano Ceramic →</span>
          </button>
        </Html>
      </group>

      {/* ============================================================
          LIVE DETAILED UNIT 3: GUJAPPA MOTORS (shifted East for clean breathing space)
      ============================================================ */}
      <group
        position={[32, 0, 5.5]}
        scale={0.82}
        onClick={(e) => {
          e.stopPropagation();
          onSelectFacility('motors');
        }}
        {...makeHover('motors')}
      >
        <WorkshopModel
          embedded
          selectedZoneId={null}
          hoveredZoneId={hovered === 'motors' ? 'service-bay' : null}
          onSelectZone={() => onSelectFacility('motors')}
          onHoverZone={noop}
        />
        <Html position={[2, 10.6, -4]} center distanceFactor={74} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={() => onSelectFacility('motors')}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.07em] shadow-xl transition-all ${
              hovered === 'motors'
                ? 'scale-110 border-white bg-[#F58220] text-white'
                : 'border-[#F58220] bg-[#092D63] text-white hover:bg-[#F58220]'
            }`}
          >
            <span className="rounded-full bg-[#F58220] px-1.5 py-0.5 text-[8px]">02</span>
            <span>Gujappa Motors →</span>
          </button>
        </Html>
      </group>
    </group>
  );
}
