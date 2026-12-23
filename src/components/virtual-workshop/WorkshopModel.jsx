import React, { useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { AnimatedPerson, WalkingPerson } from './AnimatedPeople';
import {
  AutoGlassDoor,
  TrackedBayVehicle,
  BusinessServiceCycle,
  ServiceCustomerFlow,
  ArchitecturalRoof,
} from './WorkshopAutomation';
import { WORKSHOP_CONFIG, WORKSHOP_ZONES } from '../../data/workshopZones';
import {
  createConcreteTexture,
  createEpoxyTexture,
  createAsphaltTexture,
  createSignboardTexture,
} from '../../utils/workshopTextures';

const NAVY = '#092D63';
const ORANGE = '#F58220';
const DARK_METAL = '#1E293B';

/**
 * Multi-category sleek low-poly vehicle (sedan, suv, hatchback).
 */
function Vehicle({ position = [0, 0, 0], rotation = [0, 0, 0], color = '#1E3A5F', type = 'sedan', liftHeight = 0 }) {
  const specs = {
    sedan: { w: 1.72, l: 4.15, bodyH: 0.54, cabW: 1.46, cabL: 2.0, cabH: 0.5, cabZ: -0.08 },
    suv: { w: 1.85, l: 4.35, bodyH: 0.68, cabW: 1.6, cabL: 2.6, cabH: 0.58, cabZ: -0.18 },
    hatchback: { w: 1.62, l: 3.55, bodyH: 0.54, cabW: 1.4, cabL: 2.05, cabH: 0.52, cabZ: -0.22 },
  }[type] || { w: 1.72, l: 4.15, bodyH: 0.54, cabW: 1.46, cabL: 2.0, cabH: 0.5, cabZ: -0.08 };

  const wheelY = 0.32;
  const bodyY = wheelY + specs.bodyH * 0.5 + 0.08;
  const cabY = bodyY + specs.bodyH * 0.5 + specs.cabH * 0.44;
  const wheelX = specs.w * 0.46;
  const wheelZ = specs.l * 0.31;

  return (
    <group position={[position[0], position[1] + liftHeight, position[2]]} rotation={rotation}>
      <mesh position={[0, bodyY, 0]} castShadow receiveShadow>
        <boxGeometry args={[specs.w, specs.bodyH, specs.l]} />
        <meshStandardMaterial color={color} metalness={0.55} roughness={0.28} />
      </mesh>
      <mesh position={[0, cabY, specs.cabZ]} castShadow receiveShadow>
        <boxGeometry args={[specs.cabW, specs.cabH, specs.cabL]} />
        <meshStandardMaterial color={color} metalness={0.55} roughness={0.26} />
      </mesh>
      <mesh position={[0, cabY - 0.01, specs.cabZ]}>
        <boxGeometry args={[specs.cabW + 0.03, specs.cabH * 0.72, specs.cabL * 0.92]} />
        <meshStandardMaterial color="#0F172A" metalness={0.85} roughness={0.12} />
      </mesh>
      <mesh position={[-specs.w * 0.33, bodyY + 0.05, specs.l * 0.5 + 0.01]}>
        <boxGeometry args={[0.36, 0.12, 0.04]} />
        <meshStandardMaterial color="#F8FAFC" emissive="#FFFBEB" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[specs.w * 0.33, bodyY + 0.05, specs.l * 0.5 + 0.01]}>
        <boxGeometry args={[0.36, 0.12, 0.04]} />
        <meshStandardMaterial color="#F8FAFC" emissive="#FFFBEB" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[-specs.w * 0.33, bodyY + 0.05, -specs.l * 0.5 - 0.01]}>
        <boxGeometry args={[0.38, 0.12, 0.04]} />
        <meshStandardMaterial color="#DC2626" emissive="#EF4444" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[specs.w * 0.33, bodyY + 0.05, -specs.l * 0.5 - 0.01]}>
        <boxGeometry args={[0.38, 0.12, 0.04]} />
        <meshStandardMaterial color="#DC2626" emissive="#EF4444" emissiveIntensity={0.5} />
      </mesh>
      {[
        [-wheelX, wheelZ],
        [wheelX, wheelZ],
        [-wheelX, -wheelZ],
        [wheelX, -wheelZ],
      ].map(([wx, wz], idx) => (
        <group key={idx} position={[wx, wheelY, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.22, 16]} />
            <meshStandardMaterial color="#171C25" roughness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.19, 0.19, 0.24, 12]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Two-post hydraulic service lift bay. */
function ServiceLiftBay({ position, carColor, carType = 'sedan', liftHeight = 0 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.4, 5.2]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.03, 2.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 0.14]} />
        <meshStandardMaterial color={ORANGE} />
      </mesh>
      {[-1.55, 1.55].map((px) => (
        <group key={px} position={[px, 0, -0.05]}>
          <mesh position={[0, 1.85, 0]} castShadow>
            <boxGeometry args={[0.24, 3.7, 0.24]} />
            <meshStandardMaterial color={NAVY} metalness={0.45} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <boxGeometry args={[0.28, 0.4, 0.28]} />
            <meshStandardMaterial color={ORANGE} roughness={0.4} />
          </mesh>
          <mesh position={[px < 0 ? 0.45 : -0.45, liftHeight + 0.12, 0]}>
            <boxGeometry args={[0.88, 0.08, 0.16]} />
            <meshStandardMaterial color={DARK_METAL} metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.68, -0.05]} castShadow>
        <boxGeometry args={[3.32, 0.15, 0.2]} />
        <meshStandardMaterial color={ORANGE} metalness={0.4} roughness={0.45} />
      </mesh>
      {carColor && (
        <Vehicle position={[0, 0, 0]} color={carColor} type={carType} liftHeight={liftHeight} />
      )}
    </group>
  );
}

/** Rolling navy/orange tool cabinet. */
function ToolCabinet({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[1.05, 0.94, 0.52]} />
        <meshStandardMaterial color={NAVY} metalness={0.45} roughness={0.4} />
      </mesh>
      {[0.24, 0.46, 0.7].map((y) => (
        <mesh key={y} position={[0, y, 0.27]}>
          <boxGeometry args={[0.9, 0.06, 0.03]} />
          <meshStandardMaterial color={ORANGE} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

/** Multi-tier industrial spare parts racking. */
function StorageRack({ position }) {
  return (
    <group position={position}>
      {[
        [-1.35, -0.42],
        [1.35, -0.42],
        [-1.35, 0.42],
        [1.35, 0.42],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.65, z]} castShadow>
          <boxGeometry args={[0.09, 3.3, 0.09]} />
          <meshStandardMaterial color={NAVY} metalness={0.5} roughness={0.45} />
        </mesh>
      ))}
      {[0.6, 1.45, 2.3, 3.1].map((y, idx) => (
        <group key={y}>
          <mesh position={[0, y, 0]} castShadow>
            <boxGeometry args={[2.8, 0.08, 0.94]} />
            <meshStandardMaterial color={ORANGE} roughness={0.45} />
          </mesh>
          {idx < 3 && (
            <>
              <mesh position={[-0.75, y + 0.28, 0]} castShadow>
                <boxGeometry args={[0.7, 0.45, 0.6]} />
                <meshStandardMaterial color="#D6C4A6" roughness={0.85} />
              </mesh>
              <mesh position={[0.15, y + 0.24, 0]} castShadow>
                <boxGeometry args={[0.55, 0.38, 0.55]} />
                <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
              </mesh>
              <mesh position={[0.85, y + 0.26, 0]} castShadow>
                <boxGeometry args={[0.52, 0.42, 0.56]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.7} />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  );
}

/** Structural divider wall helper matching the crisp bold black blueprint lines. */
function BlueprintWall({ position, size, color = '#E2E8F0', height = 4.2, opacity = 1 }) {
  return (
    <mesh position={[position[0], height / 2, position[1]]} castShadow receiveShadow>
      <boxGeometry args={[size[0], height, size[1]]} />
      <meshStandardMaterial
        color={color}
        roughness={0.72}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

/** Framed translucent tempered glass partition for workshop bay separations. */
function GlassPartition({ position, size, height = 3.0 }) {
  const isHorizontal = size[0] >= size[1];
  const length = isHorizontal ? size[0] : size[1];
  const mullionCount = Math.max(2, Math.floor(length / 4.2));

  return (
    <group
      position={[position[0], 0, position[1]]}
      rotation={[0, isHorizontal ? 0 : Math.PI / 2, 0]}
    >
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[length - 0.1, height - 0.26, 0.08]} />
        <meshStandardMaterial
          color="#BAE6FD"
          transparent
          opacity={0.34}
          metalness={0.35}
          roughness={0.08}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <boxGeometry args={[length, 0.22, 0.18]} />
        <meshStandardMaterial color={NAVY} metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, height - 0.08, 0]}>
        <boxGeometry args={[length, 0.16, 0.16]} />
        <meshStandardMaterial color={NAVY} metalness={0.55} roughness={0.35} />
      </mesh>
      {Array.from({ length: mullionCount + 1 }).map((_, idx) => {
        const mx = -length / 2 + (idx / mullionCount) * length;
        return (
          <mesh key={idx} position={[mx, height / 2, 0]}>
            <boxGeometry args={[0.09, height, 0.14]} />
            <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
          </mesh>
        );
      })}
    </group>
  );
}

function Tree({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.26, 2.4, 8]} />
        <meshStandardMaterial color="#5C4033" roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.0, 0]} castShadow>
        <dodecahedronGeometry args={[1.45, 1]} />
        <meshStandardMaterial color="#2D5A3D" roughness={0.88} />
      </mesh>
    </group>
  );
}

function ExternalGlbModel() {
  const { scene } = useGLTF(WORKSHOP_CONFIG.glbModelUrl);
  return <primitive object={scene} />;
}

/** Interactive floor highlight pad for every blueprint zone. */
function InteractiveZonePad({ zone, isSelected, isHovered, onSelect, onHover }) {
  const [cx, , cz] = zone.center;
  const [w, d] = zone.size;

  return (
    <group position={[cx, 0.032, cz]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(zone.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover(zone.id);
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
        receiveShadow
      >
        <planeGeometry args={[w - 0.12, d - 0.12]} />
        <meshStandardMaterial
          color={isSelected ? ORANGE : isHovered ? '#3B82F6' : zone.color}
          transparent
          opacity={isSelected ? 0.34 : isHovered ? 0.22 : 0.28}
          roughness={0.8}
        />
      </mesh>

      {/* Crisp black blueprint floor border + active orange highlight */}
      <group position={[0, 0.04, 0]}>
        <mesh position={[0, 0, d / 2 - 0.06]}>
          <boxGeometry args={[w, isSelected || isHovered ? 0.12 : 0.05, isSelected || isHovered ? 0.24 : 0.12]} />
          <meshStandardMaterial color={isSelected ? ORANGE : isHovered ? '#2563EB' : '#1E293B'} />
        </mesh>
        <mesh position={[0, 0, -d / 2 + 0.06]}>
          <boxGeometry args={[w, isSelected || isHovered ? 0.12 : 0.05, isSelected || isHovered ? 0.24 : 0.12]} />
          <meshStandardMaterial color={isSelected ? ORANGE : isHovered ? '#2563EB' : '#1E293B'} />
        </mesh>
        <mesh position={[-w / 2 + 0.06, 0, 0]}>
          <boxGeometry args={[isSelected || isHovered ? 0.24 : 0.12, isSelected || isHovered ? 0.12 : 0.05, d]} />
          <meshStandardMaterial color={isSelected ? ORANGE : isHovered ? '#2563EB' : '#1E293B'} />
        </mesh>
        <mesh position={[w / 2 - 0.06, 0, 0]}>
          <boxGeometry args={[isSelected || isHovered ? 0.24 : 0.12, isSelected || isHovered ? 0.12 : 0.05, d]} />
          <meshStandardMaterial color={isSelected ? ORANGE : isHovered ? '#2563EB' : '#1E293B'} />
        </mesh>
      </group>
    </group>
  );
}

export function WorkshopModel({
  selectedZoneId,
  hoveredZoneId,
  onSelectZone,
  onHoverZone,
  showRoof = false,
  embedded = false,
}) {
  const concreteTex = useMemo(() => createConcreteTexture(12, 12), []);
  const epoxyTex = useMemo(() => createEpoxyTexture('#DDE5EE', '#94A3B8', 7, 4), []);
  const asphaltTex = useMemo(() => createAsphaltTexture(14, 1), []);
  const entrySignTex = useMemo(
    () => createSignboardTexture('GUJAPPA MOTORS', 'Bridge Company Entry Point', NAVY, ORANGE),
    []
  );
  const serviceSignTex = useMemo(
    () => createSignboardTexture('CAR SERVICE BAY', '15 Multi-Brand Bays', NAVY, ORANGE),
    []
  );
  const deliverySignTex = useMemo(
    () => createSignboardTexture('DELIVERY AREA', 'Final Handover', NAVY, ORANGE),
    []
  );
  const paintCarRef = useRef({ x: -10.2, z: 0.5 });
  const cleaningCarRef = useRef({ x: 14.5, z: 6.5 });
  const deliveryCarRef = useRef({ x: 12.2, z: 11.8 });
  const motorsCustomerRef = useRef({ x: 15.5, z: 26.2 });
  const acCustRef = useRef(null);
  const elecCustRef = useRef(null);
  const tinCustRef = useRef(null);
  const insCustRef = useRef(null);
  const washCustRef = useRef(null);

  if (WORKSHOP_CONFIG.useExternalGlb) {
    return <ExternalGlbModel />;
  }

  return (
    <group>
      {/* Surrounding plot ground & road (hidden when embedded inside Master Map) */}
      {!embedded && (
        <>
          <mesh position={[0, -0.04, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[124, 92]} />
            <meshStandardMaterial color="#E5EBF2" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.01, 33.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[108, 7]} />
            <meshStandardMaterial map={asphaltTex} roughness={0.9} />
          </mesh>
        </>
      )}

      {/* Main workshop concrete footprint (-30..+30, -31..+23.6) */}
      <mesh position={[0, -0.01, -3.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60.5, 55]} />
        <meshStandardMaterial map={concreteTex} roughness={0.86} />
      </mesh>

      {/* Service Bay epoxy floor (-9..+20, -12..+4) */}
      <mesh position={[5.5, 0.018, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[29, 16]} />
        <meshStandardMaterial map={epoxyTex} roughness={0.42} metalness={0.12} />
      </mesh>

      {/* Interactive Zone Pads (all 20 blueprint zones) */}
      {WORKSHOP_ZONES.map((zone) => (
        <InteractiveZonePad
          key={zone.id}
          zone={zone}
          isSelected={selectedZoneId === zone.id}
          isHovered={hoveredZoneId === zone.id}
          onSelect={onSelectZone}
          onHover={onHoverZone}
        />
      ))}

      {/* ============================================================
          OUTER PERIMETER WALLS (Exact blueprint rectangle: -30..+30, -31..+23.6)
      ============================================================ */}
      {/* North rear wall (Yard boundary) */}
      <BlueprintWall position={[0, -31]} size={[60.6, 0.45]} color="#CBD5E1" height={1.9} />
      {/* Yard-to-Building dividing wall (-30..+30 at Z=-21) */}
      <BlueprintWall position={[-26.5, -21]} size={[7.2, 0.4]} color={NAVY} height={3.6} />
      <BlueprintWall position={[10.5, -21]} size={[39.2, 0.4]} color={NAVY} height={4.4} />
      {/* West outer wall */}
      <BlueprintWall position={[-30, -1.5]} size={[0.45, 59]} color="#F1F5F9" height={4.6} />
      {/* East outer wall */}
      <BlueprintWall position={[30, -1.5]} size={[0.45, 59]} color="#F1F5F9" height={4.6} />

      {/* Toggleable Architectural Roofs over all enclosed GUJAPPA MOTORS sections */}
      {showRoof && (
        <>
          {/* Main 15-Bay Car Service Bay */}
          <ArchitecturalRoof position={[5.5, 5.8, -4]} size={[29.4, 16.4]} opacity={0.58} />
          {/* West Bodyshop Wing: Tinkering (10 Bays) & Paint Booth */}
          <ArchitecturalRoof position={[-23, 5.0, -8]} size={[14.4, 26.2]} opacity={0.6} />
          {/* North Operations Block: Customer Lounge, Office & Spare Inventory */}
          <ArchitecturalRoof position={[10.5, 4.6, -16.5]} size={[39.4, 9.4]} opacity={0.64} />
          {/* East Wing: Technicians Rest Area & Car Cleaning Bay */}
          <ArchitecturalRoof position={[25, 4.6, 2.5]} size={[10.4, 29.4]} opacity={0.6} />
          {/* Lower Specialist Row: Alloy Wheel, Electricals, A/C, Steam & Foam Wash */}
          <ArchitecturalRoof position={[-9.5, 3.8, 15]} size={[41.4, 6.4]} opacity={0.58} />
        </>
      )}

      {/* ============================================================
          01 — YARD (Top strip: X -30..+30, Z -31..-21)
      ============================================================ */}
      {[-22, -14, -6, 2, 10, 18, 24].map((yx, idx) => (
        <Vehicle
          key={`yard-car-${yx}`}
          position={[yx, 0, -26]}
          rotation={[0, 0, 0]}
          color={['#1E293B', '#CBD5E1', '#092D63', '#DC2626', '#64748B', '#FFFFFF', '#334155'][idx]}
          type={idx % 2 === 0 ? 'sedan' : 'suv'}
        />
      ))}

      {/* ============================================================
          02 — TINKERING AREA – 10 BAYS (West vertical strip: X -30..-23, Z -21..-4)
      ============================================================ */}
      <GlassPartition position={[-23, -12.5]} size={[0.18, 17]} height={3.4} />
      {[-19.2, -15.8, -12.4, -9.0, -5.6].map((tz, i) => (
        <React.Fragment key={`tink-${i}`}>
          <Vehicle
            position={[-26.5, 0, tz]}
            rotation={[0, Math.PI / 2, 0]}
            color={['#475569', '#B91C1C', '#E2E8F0', '#1E3A8A', '#F59E0B'][i]}
            type={i % 2 === 0 ? 'hatchback' : 'sedan'}
          />
          <ToolCabinet position={[-29.2, 0, tz]} />
        </React.Fragment>
      ))}
      {/* Second visual row marker showing 10-bay capacity label on west wall */}
      <mesh position={[-29.7, 3.2, -12.5]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[12, 0.25, 0.14]} />
        <meshStandardMaterial color={ORANGE} />
      </mesh>

      {/* ============================================================
          03 — PAINT BOOTH (Directly below Tinkering: X -30..-16, Z -4..+5)
      ============================================================ */}
      <group position={[-23, 0, 0.5]}>
        <mesh position={[0, 2.4, -4.35]} castShadow>
          <boxGeometry args={[14, 4.8, 0.3]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0, 2.4, 4.35]} castShadow>
          <boxGeometry args={[14, 4.8, 0.3]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        {/* East glass side piers flanking the automated Paint Booth sliding door (exact 0.00m seam) */}
        <GlassPartition position={[6.88, -3.65]} size={[0.16, 1.7]} height={4.2} />
        <GlassPartition position={[6.88, 3.65]} size={[0.16, 1.7]} height={4.2} />
        <mesh position={[6.88, 4.5, 0]}>
          <boxGeometry args={[0.35, 0.6, 8.8]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
        {/* Downdraft floor grating */}
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10.5, 6.2]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.5} />
        </mesh>
        {/* Ceiling LED strips */}
        {[-1.8, 0, 1.8].map((z) => (
          <mesh key={z} position={[0, 4.5, z]}>
            <boxGeometry args={[9.5, 0.12, 0.45]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1.1} />
          </mesh>
        ))}
        <mesh position={[-4.5, 5.6, -2.5]} castShadow>
          <cylinderGeometry args={[0.75, 0.75, 2.2, 16]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.7} />
        </mesh>
      </group>
      {/* Automated Paint Booth Glass Entry Door (X = -16.12, Z = 0.5) + Live Vehicle */}
      <AutoGlassDoor
        position={[-16.12, 0.5]}
        axis="z"
        openingWidth={5.6}
        height={4.0}
        trackerRefs={[paintCarRef]}
        triggerDist={5.8}
      />
      <TrackedBayVehicle
        start={[-11.2, 0.5]}
        end={[-23.0, 0.5]}
        rotationY={-Math.PI / 2}
        axis="x"
        phaseOffset={0.12}
        cycleSeconds={22}
        trackerRef={paintCarRef}
      >
        <Vehicle position={[0, 0.04, 0]} color="#092D63" type="sedan" />
      </TrackedBayVehicle>

      {/* ============================================================
          04 — CUSTOMER LOUNGE (X -9..+1, Z -21..-12)
      ============================================================ */}
      <group position={[-4, 0, -16.5]}>
        <BlueprintWall position={[-4.85, 0]} size={[0.3, 9]} color={NAVY} height={4.2} />
        <BlueprintWall position={[4.85, 0]} size={[0.3, 9]} color="#CBD5E1" height={4.2} />
        <GlassPartition position={[-3.15, 4.42]} size={[3.1, 0.14]} height={3.8} />
        <GlassPartition position={[3.15, 4.42]} size={[3.1, 0.14]} height={3.8} />
        <mesh position={[0, 4.05, 4.45]}>
          <boxGeometry args={[10, 0.45, 0.3]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
        <mesh position={[-2.2, 0.45, -1.5]} castShadow>
          <boxGeometry args={[3.4, 0.8, 1.2]} />
          <meshStandardMaterial color={NAVY} />
        </mesh>
        <mesh position={[2.2, 0.45, -1.5]} castShadow>
          <boxGeometry args={[3.4, 0.8, 1.2]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0, 0.35, 1.2]} castShadow>
          <boxGeometry args={[2.5, 0.48, 1.2]} />
          <meshStandardMaterial color="#D6C4A6" />
        </mesh>
      </group>
      {/* Customer Lounge Automated Glass Door (exact world space) */}
      <AutoGlassDoor
        position={[-4, -12.08]}
        axis="x"
        openingWidth={3.2}
        height={3.6}
        trackerRefs={[motorsCustomerRef, acCustRef, elecCustRef, tinCustRef, insCustRef, washCustRef]}
        triggerDist={3.8}
      />

      {/* ============================================================
          05 — OFFICE (X +1..+11, Z -21..-12)
      ============================================================ */}
      <group position={[6, 0, -16.5]}>
        <BlueprintWall position={[4.85, 0]} size={[0.3, 9]} color="#CBD5E1" height={4.2} />
        <GlassPartition position={[-3.15, 4.42]} size={[3.1, 0.14]} height={3.8} />
        <GlassPartition position={[3.15, 4.42]} size={[3.1, 0.14]} height={3.8} />
        <mesh position={[0, 4.05, 4.45]}>
          <boxGeometry args={[10, 0.45, 0.3]} />
          <meshStandardMaterial color={NAVY} />
        </mesh>
        {[-2.2, 2.2].map((dx) => (
          <mesh key={dx} position={[dx, 0.45, 0]} castShadow>
            <boxGeometry args={[2.6, 0.82, 1.25]} />
            <meshStandardMaterial color="#CBD5E1" />
          </mesh>
        ))}
      </group>
      {/* Office & Billing Automated Glass Door (exact world space) */}
      <AutoGlassDoor
        position={[6, -12.08]}
        axis="x"
        openingWidth={3.2}
        height={3.6}
        trackerRefs={[motorsCustomerRef, acCustRef, elecCustRef, tinCustRef, insCustRef, washCustRef]}
        triggerDist={3.8}
      />

      {/* ============================================================
          06 — SPARE INVENTORY (X +11..+30, Z -21..-12)
      ============================================================ */}
      <group position={[20.5, 0, -16.5]}>
        <BlueprintWall position={[0, 4.35]} size={[19, 0.35]} color={NAVY} height={4.2} />
        {[-6.5, -2.2, 2.2, 6.5].map((rx) => (
          <React.Fragment key={rx}>
            <StorageRack position={[rx, 0, -2.2]} />
            <StorageRack position={[rx, 0, 1.6]} />
          </React.Fragment>
        ))}
      </group>

      {/* ============================================================
          07 — CAR SERVICE BAY – 15 BAYS (Center-Right: X -9..+20, Z -12..+4)
          Exact blueprint horizontal split line at Z = -2.2:
            - Upper section: 10 bays (2 rows × 5 lifts)
            - Lower section:  5 bays (1 row  × 5 lifts)
      ============================================================ */}
      <BlueprintWall position={[5.5, -1.5]} size={[29, 0.18]} color="#1E293B" height={0.3} />
      <mesh position={[5.5, 4.1, -11.8]}>
        <planeGeometry args={[9.5, 2.1]} />
        <meshStandardMaterial map={serviceSignTex} />
      </mesh>
      {[-5.5, 0, 5.5, 11, 16.5].map((lx, col) => (
        <React.Fragment key={`svc-${col}`}>
          {/* Upper back row (5 bays) */}
          <ServiceLiftBay
            position={[lx, 0, -8.8]}
            carColor={['#FFFFFF', '#1E293B', '#092D63', '#CBD5E1', '#334155'][col]}
            carType={col % 2 === 0 ? 'suv' : 'sedan'}
            liftHeight={col % 2 === 0 ? 1.0 : 0.2}
          />
          {/* Upper front row (5 bays) */}
          <ServiceLiftBay
            position={[lx, 0, -3.5]}
            carColor={['#64748B', '#F8FAFC', '#DC2626', '#1D4ED8', '#0F172A'][col]}
            carType={col % 3 === 0 ? 'hatchback' : 'sedan'}
            liftHeight={col % 2 === 1 ? 0.9 : 0.15}
          />
          {/* Lower strip (5 bays) */}
          <ServiceLiftBay
            position={[lx, 0, 1.3]}
            carColor={col === 3 ? null : ['#0F172A', '#E2E8F0', '#475569', '#092D63', '#CBD5E1'][col]}
            carType="sedan"
            liftHeight={0}
          />
          <ToolCabinet position={[lx + 2.1, 0, -8.8]} />
        </React.Fragment>
      ))}

      {/* ============================================================
          08 — TECHNICIANS REST AREA (X +20..+30, Z -12..-5)
      ============================================================ */}
      <group position={[25, 0, -8.5]}>
        <BlueprintWall position={[-4.85, 0]} size={[0.3, 7]} color="#94A3B8" height={3.8} />
        <BlueprintWall position={[0, 3.35]} size={[10, 0.3]} color="#1E293B" height={3.8} />
        <mesh position={[2.2, 1.05, -2.2]} castShadow>
          <boxGeometry args={[3.8, 2.0, 0.75]} />
          <meshStandardMaterial color={NAVY} metalness={0.4} />
        </mesh>
        <mesh position={[-1.5, 0.45, 0.6]} castShadow>
          <boxGeometry args={[3.2, 0.8, 1.4]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
      </group>

      {/* ============================================================
          09 — CAR CLEANING BAY (Right vertical wing: X +20..+30, Z -5..+18)
      ============================================================ */}
      <group position={[25, 0, 6.5]}>
        <GlassPartition position={[-4.85, -7.1]} size={[0.18, 8.8]} height={2.8} />
        <GlassPartition position={[-4.85, 7.1]} size={[0.18, 8.8]} height={2.8} />
        {[-7, 7].map((cz, i) => (
          <Vehicle
            key={`clean-${i}`}
            position={[0.4, 0, cz]}
            rotation={[0, Math.PI / 2, 0]}
            color={['#092D63', '#1E293B'][i]}
            type={i === 1 ? 'suv' : 'hatchback'}
          />
        ))}
      </group>
      {/* Car Cleaning Bay Automated Glass Entry Door (world X = 20.15, Z = 6.5) */}
      <AutoGlassDoor
        position={[20.15, 6.5]}
        axis="z"
        openingWidth={5.4}
        height={2.8}
        trackerRefs={[cleaningCarRef]}
        triggerDist={5.4}
      />
      <TrackedBayVehicle
        start={[16.8, 6.5]}
        end={[25.4, 6.5]}
        rotationY={Math.PI / 2}
        axis="x"
        phaseOffset={0.62}
        cycleSeconds={22}
        trackerRef={cleaningCarRef}
      >
        <Vehicle position={[0, 0, 0]} color="#E2E8F0" type="suv" />
      </TrackedBayVehicle>

      {/* ============================================================
          10, 11, 12 — LOWER-MIDDLE HEADER STRIP (Z +9..+12)
      ============================================================ */}
      {/* Divider along Z = +9 (Glass Partition) */}
      <GlassPartition position={[-9.5, 9]} size={[41, 0.18]} height={1.8} />
      {/* 12 — Car Wash Ramp (Elevated steel dual-rail ramp at X +3..+11, Z +10.5) */}
      <group position={[7, 0, 10.5]}>
        <mesh position={[-1.0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.55, 0.9, 2.6]} />
          <meshStandardMaterial color={ORANGE} metalness={0.5} />
        </mesh>
        <mesh position={[1.0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.55, 0.9, 2.6]} />
          <meshStandardMaterial color={ORANGE} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.95, 0]} castShadow>
          <boxGeometry args={[3.8, 0.14, 2.7]} />
          <meshStandardMaterial color="#334155" metalness={0.65} />
        </mesh>
        <Vehicle position={[0, 1.02, 0]} rotation={[0, Math.PI / 2, 0]} color="#FFFFFF" type="hatchback" />
      </group>

      {/* ============================================================
          13..17 — MAIN LOWER SERVICE ROW (Z +12..+18)
      ============================================================ */}
      <GlassPartition position={[-9.5, 12]} size={[41, 0.18]} height={2.4} />
      {/* Vertical glass bay separators */}
      {[-18, -11, -4, 3, 11].map((px) => (
        <GlassPartition key={`sep-${px}`} position={[px, 15]} size={[0.18, 6]} height={2.8} />
      ))}

      {/* 13 Alloy Wheel & Wheel Cup */}
      <group position={[-24, 0, 15]}>
        {[-3.2, -1.6, 0, 1.6, 3.2].map((wx) => (
          <mesh key={wx} position={[wx, 1.1, -2.3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.24, 16]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
          </mesh>
        ))}
        <Vehicle position={[0, 0, 0.6]} rotation={[0, Math.PI / 2, 0]} color="#1E293B" type="suv" />
      </group>

      {/* 14 Electricals */}
      <group position={[-14.5, 0, 15]}>
        <ToolCabinet position={[-2.2, 0, -2.1]} />
        <Vehicle position={[0.4, 0, 0.3]} color="#F8FAFC" type="sedan" />
      </group>

      {/* 15 A/C Service */}
      <group position={[-7.5, 0, 15]}>
        <mesh position={[-2.2, 0.72, -2.0]} castShadow>
          <boxGeometry args={[0.9, 1.4, 0.75]} />
          <meshStandardMaterial color="#0284C7" metalness={0.4} />
        </mesh>
        <Vehicle position={[0.4, 0, 0.3]} color="#475569" type="sedan" />
      </group>

      {/* 16 Steam Wash */}
      <group position={[-0.5, 0, 15]}>
        <mesh position={[-2.9, 1.6, 0]}>
          <boxGeometry args={[0.22, 3.2, 0.22]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
        <mesh position={[2.9, 1.6, 0]}>
          <boxGeometry args={[0.22, 3.2, 0.22]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
        <mesh position={[0, 3.2, 0]}>
          <boxGeometry args={[6.0, 0.26, 0.3]} />
          <meshStandardMaterial color={NAVY} />
        </mesh>
        <Vehicle position={[0, 0, 0.2]} color="#E2E8F0" type="hatchback" />
      </group>

      {/* 17 Car Wash Bay / Foam Wash */}
      <group position={[7, 0, 15]}>
        <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.8, 4.8]} />
          <meshStandardMaterial color="#334155" metalness={0.55} />
        </mesh>
        <Vehicle position={[0, 0.045, 0.2]} color="#092D63" type="suv" />
      </group>

      {/* ============================================================
          18 — DELIVERY AREA (Full-width front canopy: X -30..+30, Z +18..+23.6)
      ============================================================ */}
      <group position={[0, 0, 20.8]}>
        {/* Glass side piers flanking the 5 bay automated doors + Delivery door (exact 0.00m seam) */}
        <GlassPartition position={[-28.2, -2.75]} size={[3.6, 0.18]} height={3.2} />
        <GlassPartition position={[-19.8, -2.75]} size={[3.6, 0.18]} height={3.2} />
        <GlassPartition position={[-17.45, -2.75]} size={[1.1, 0.18]} height={3.2} />
        <GlassPartition position={[-11.55, -2.75]} size={[1.1, 0.18]} height={3.2} />
        <GlassPartition position={[-10.45, -2.75]} size={[1.1, 0.18]} height={3.2} />
        <GlassPartition position={[-4.55, -2.75]} size={[1.1, 0.18]} height={3.2} />
        <GlassPartition position={[-3.45, -2.75]} size={[1.1, 0.18]} height={3.2} />
        <GlassPartition position={[2.45, -2.75]} size={[1.1, 0.18]} height={3.2} />
        <GlassPartition position={[3.8, -2.75]} size={[1.6, 0.18]} height={3.2} />
        <GlassPartition position={[17.5, -2.75]} size={[5.0, 0.18]} height={3.2} />
        {/* Canopy roof along front */}
        <mesh position={[0, 4.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[60, 0.32, 5.4]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={0.72} roughness={0.35} />
        </mesh>
        <mesh position={[0, 4.15, 2.75]}>
          <boxGeometry args={[60, 0.5, 0.16]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
        <mesh position={[-8, 4.75, 2.8]}>
          <planeGeometry args={[6.4, 1.35]} />
          <meshStandardMaterial map={deliverySignTex} />
        </mesh>
        {[-20, -10, 0].map((dx, i) => (
          <Vehicle
            key={`deliv-${dx}`}
            position={[dx, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            color={['#FFFFFF', '#092D63', '#CBD5E1'][i]}
            type={i === 1 ? 'sedan' : 'suv'}
          />
        ))}
      </group>
      {/* 5 Automated Glass Sliding Bay Doors opening cleanly into Delivery Area (world Z = 18.05) */}
      <AutoGlassDoor position={[-24.0, 18.05]} axis="x" openingWidth={4.8} height={3.2} trackerRefs={[]} triggerDist={4.2} />
      <AutoGlassDoor position={[-14.5, 18.05]} axis="x" openingWidth={4.8} height={3.2} trackerRefs={[elecCustRef]} triggerDist={4.2} />
      <AutoGlassDoor position={[-7.5, 18.05]} axis="x" openingWidth={4.8} height={3.2} trackerRefs={[acCustRef]} triggerDist={4.2} />
      <AutoGlassDoor position={[-0.5, 18.05]} axis="x" openingWidth={4.8} height={3.2} trackerRefs={[washCustRef]} triggerDist={4.2} />
      <AutoGlassDoor position={[7.0, 18.05]} axis="x" openingWidth={4.8} height={3.2} trackerRefs={[washCustRef]} triggerDist={4.2} />
      {/* Automated Delivery Area Glass Door (world X = 12.2, Z = 18.05) */}
      <AutoGlassDoor
        position={[12.2, 18.05]}
        axis="x"
        openingWidth={5.6}
        height={3.2}
        trackerRefs={[deliveryCarRef, motorsCustomerRef]}
        triggerDist={5.4}
      />
      <BusinessServiceCycle
        serviceName="Paid Service"
        carEntryPath={[
          [15.5, 30.0],
          [15.5, 25.0],
          [12.2, 21.0],
          [12.2, 10.5],
        ]}
        carDeliveryPath={[
          [12.2, 10.5],
          [12.2, 21.0],
        ]}
        carExitPath={[
          [12.2, 21.0],
          [15.5, 25.0],
          [15.5, 30.0],
        ]}
        customerToLoungePath={[
          [14.2, 10.5],
          [13.75, -11.3],
          [-4.0, -11.3],
          [-4.0, -14.8],
        ]}
        loungeToOfficePath={[
          [-4.0, -14.8],
          [-4.0, -11.3],
          [6.0, -11.3],
          [6.0, -14.8],
        ]}
        customerToDeliveryPath={[
          [6.0, -14.8],
          [6.0, -11.3],
          [13.75, -11.3],
          [14.2, 14.5],
          [14.2, 21.0],
        ]}
        advisorIntakePos={[14.2, 8.6]}
        shirtColor="#F47700"
        cycleSeconds={52}
        phaseOffset={0.18}
        carRef={deliveryCarRef}
        customerRef={motorsCustomerRef}
        showStageBadge={!embedded}
      >
        <Vehicle position={[0, 0, 0]} color="#FFFFFF" type="sedan" />
      </BusinessServiceCycle>

      {/* ============================================================
          19 — BRIDGE COMPANY ENTRY POINT (Projecting box: X +11..+20, Z +23.6..+30)
      ============================================================ */}
      <group position={[15.5, 0, 26.8]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[9, 0.14, 6.4]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.85} />
        </mesh>
        <mesh position={[-4.5, 3.0, 2.6]} castShadow>
          <boxGeometry args={[0.7, 6.0, 0.7]} />
          <meshStandardMaterial color={NAVY} metalness={0.5} />
        </mesh>
        <mesh position={[4.5, 3.0, 2.6]} castShadow>
          <boxGeometry args={[0.7, 6.0, 0.7]} />
          <meshStandardMaterial color={NAVY} metalness={0.5} />
        </mesh>
        <mesh position={[0, 5.7, 2.6]} castShadow>
          <boxGeometry args={[10.2, 1.85, 0.8]} />
          <meshStandardMaterial color={NAVY} />
        </mesh>
        <mesh position={[0, 5.7, 3.04]}>
          <planeGeometry args={[9.4, 1.65]} />
          <meshStandardMaterial map={entrySignTex} />
        </mesh>
        <mesh position={[0, 5.7, 2.16]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[9.4, 1.65]} />
          <meshStandardMaterial map={entrySignTex} />
        </mesh>
      </group>

      {/* Perimeter landscaping trees */}
      {[-36, -33, 33, 36].map((tx) => (
        <React.Fragment key={tx}>
          <Tree position={[tx, 0, 26]} />
          <Tree position={[tx, 0, -10]} />
        </React.Fragment>
      ))}

      {/* ============================================================
          LIVE ANIMATED TECHNICIANS, ADVISORS & CUSTOMERS (MOTORS)
      ============================================================ */}
      {/* Car Service Bay technicians wrenching & inspecting vehicles */}
      <AnimatedPerson position={[-5.5, 0, -6.4]} rotationY={Math.PI} role="worker" action="inspect" phase={0.2} />
      <AnimatedPerson position={[1.8, 0, -8.8]} rotationY={-Math.PI / 2} role="worker" action="wrench" phase={1.1} />
      <AnimatedPerson position={[7.4, 0, -3.5]} rotationY={-Math.PI / 2} role="worker" action="wrench" phase={2.3} />
      <AnimatedPerson position={[11, 0, 3.6]} rotationY={Math.PI} role="worker" action="inspect" phase={0.8} />
      <AnimatedPerson position={[16.5, 0, -1.2]} rotationY={Math.PI} role="worker" action="wrench" phase={1.9} />

      {/* Tinkering Area – 10 Bays bodyshop workers */}
      <AnimatedPerson position={[-24.2, 0, -15.8]} rotationY={-Math.PI / 2} role="worker" action="wrench" phase={0.4} />
      <AnimatedPerson position={[-24.2, 0, -9.0]} rotationY={-Math.PI / 2} role="worker" action="polish" phase={1.7} />

      {/* Paint Booth spray painter sweeping paint strokes */}
      <AnimatedPerson position={[-23, 0.04, 2.5]} rotationY={Math.PI} role="worker" action="spray" shirtColor="#F8FAFC" pantsColor="#E2E8F0" phase={0.5} />

      {/* Car Cleaning, Steam Wash & Foam Wash crew */}
      <AnimatedPerson position={[23.2, 0, 0]} rotationY={Math.PI / 2} role="worker" action="wash" phase={0.3} />
      <AnimatedPerson position={[23.2, 0, 12.5]} rotationY={Math.PI / 2} role="worker" action="polish" phase={2.0} />
      <AnimatedPerson position={[-0.5, 0, 17.0]} rotationY={Math.PI} role="worker" action="wash" phase={1.0} />
      <AnimatedPerson position={[7.0, 0, 17.2]} rotationY={Math.PI} role="worker" action="wash" phase={2.5} />
      <AnimatedPerson position={[-14.5, 0, 16.8]} rotationY={Math.PI} role="worker" action="inspect" phase={0.9} />
      <AnimatedPerson position={[-7.5, 0, 16.8]} rotationY={Math.PI} role="worker" action="wrench" phase={1.5} />

      {/* Customer Lounge: seated customer & reception advisor */}
      <AnimatedPerson position={[-6.2, 0, -17.6]} rotationY={0} role="customer" action="seated" shirtColor="#2563EB" phase={0.2} />
      <AnimatedPerson position={[6, 0, -15.2]} rotationY={0} role="advisor" action="handover" phase={0.7} />

      {/* Delivery Area: advisor handing over vehicle */}
      <AnimatedPerson position={[-10.2, 0, 22.1]} rotationY={Math.PI} role="advisor" action="handover" phase={0.1} />
      <AnimatedPerson position={[-8.8, 0, 22.1]} rotationY={-Math.PI / 2} role="customer" action="handover" shirtColor="#0EA5E9" phase={0.6} />

      {/* Walking staff across clear aisles */}
      <WalkingPerson from={[-12, 0, 7]} to={[12, 0, 7]} speed={1.8} role="worker" phase={1.0} />
      <WalkingPerson from={[13.6, 0, -11.3]} to={[26, 0, -11.3]} speed={1.5} role="worker" phase={2.1} />

      {/* Reduced, Realistic Service Customers (Paid Service primary cycle + A/C + Tin & Paint) */}
      <ServiceCustomerFlow
        serviceName="A/C Service"
        badgeColor="#0284C7"
        shirtColor="#0284C7"
        bayPos={[-7.5, 17.6]}
        toLoungePath={[[-7.5, 17.6], [13.75, 17.6], [13.75, -11.3], [-4.0, -11.3], [-5.4, -14.8]]}
        toOfficePath={[[-5.4, -14.8], [-4.0, -11.3], [6.0, -11.3], [4.8, -14.8]]}
        toBayPath={[[4.8, -14.8], [6.0, -11.3], [13.75, -11.3], [13.75, 17.6], [-7.5, 17.6]]}
        cycleSeconds={46}
        phaseOffset={0.15}
        trackerRef={acCustRef}
        showBadge={!embedded}
      />
      <ServiceCustomerFlow
        serviceName="Tin & Paint"
        badgeColor="#DC2626"
        shirtColor="#DC2626"
        bayPos={[-14.2, 2.2]}
        toLoungePath={[[-14.2, 2.2], [-14.2, -11.3], [-4.0, -11.3], [-2.0, -14.8]]}
        toOfficePath={[[-2.0, -14.8], [-4.0, -11.3], [6.0, -11.3], [7.4, -14.8]]}
        toBayPath={[[7.4, -14.8], [6.0, -11.3], [-14.2, -11.3], [-14.2, 2.2]]}
        cycleSeconds={50}
        phaseOffset={0.58}
        trackerRef={tinCustRef}
        showBadge={!embedded}
      />
    </group>
  );
}
