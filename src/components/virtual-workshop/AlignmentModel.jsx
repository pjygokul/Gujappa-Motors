import React, { useMemo, useRef } from 'react';
import { ALIGNMENT_ZONES } from '../../data/alignmentZones';
import { AnimatedPerson, WalkingPerson } from './AnimatedPeople';
import {
  AutoGlassDoor,
  TrackedBayVehicle,
  BusinessServiceCycle,
  ServiceCustomerFlow,
  ArchitecturalRoof,
} from './WorkshopAutomation';
import {
  createConcreteTexture,
  createEpoxyTexture,
  createAsphaltTexture,
  createSignboardTexture,
} from '../../utils/workshopTextures';

const NAVY = '#092D63';
const ORANGE = '#F58220';

function Vehicle({ position = [0, 0, 0], rotation = [0, 0, 0], color = '#1E293B', type = 'sedan' }) {
  const specs = {
    sedan: { w: 1.66, l: 3.9, bodyH: 0.52, cabW: 1.4, cabL: 1.9, cabH: 0.48, cabZ: -0.06 },
    suv: { w: 1.78, l: 4.1, bodyH: 0.64, cabW: 1.54, cabL: 2.4, cabH: 0.55, cabZ: -0.15 },
    hatchback: { w: 1.56, l: 3.35, bodyH: 0.5, cabW: 1.36, cabL: 1.9, cabH: 0.48, cabZ: -0.18 },
  }[type] || { w: 1.66, l: 3.9, bodyH: 0.52, cabW: 1.4, cabL: 1.9, cabH: 0.48, cabZ: -0.06 };

  const wheelY = 0.3;
  const bodyY = wheelY + specs.bodyH * 0.5 + 0.06;
  const cabY = bodyY + specs.bodyH * 0.5 + specs.cabH * 0.44;
  const wheelX = specs.w * 0.46;
  const wheelZ = specs.l * 0.3;

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, bodyY, 0]} castShadow receiveShadow>
        <boxGeometry args={[specs.w, specs.bodyH, specs.l]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.24} />
      </mesh>
      <mesh position={[0, cabY, specs.cabZ]} castShadow receiveShadow>
        <boxGeometry args={[specs.cabW, specs.cabH, specs.cabL]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.22} />
      </mesh>
      <mesh position={[0, cabY - 0.01, specs.cabZ]}>
        <boxGeometry args={[specs.cabW + 0.03, specs.cabH * 0.72, specs.cabL * 0.92]} />
        <meshStandardMaterial color="#0F172A" metalness={0.85} roughness={0.12} />
      </mesh>
      {[
        [-wheelX, wheelZ],
        [wheelX, wheelZ],
        [-wheelX, -wheelZ],
        [wheelX, -wheelZ],
      ].map(([wx, wz], idx) => (
        <group key={idx} position={[wx, wheelY, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 14]} />
            <meshStandardMaterial color="#171C25" roughness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.18, 0.18, 0.22, 12]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CompoundWall({ position, size, height = 3.4 }) {
  return (
    <group position={[position[0], 0, position[1]]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[size[0], height, size[1]]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.75} />
      </mesh>
      <mesh position={[0, height + 0.12, 0]} castShadow>
        <boxGeometry args={[size[0] + 0.12, 0.24, size[1] + 0.12]} />
        <meshStandardMaterial color={NAVY} roughness={0.45} />
      </mesh>
      <mesh position={[0, height - 0.16, 0]}>
        <boxGeometry args={[size[0] + 0.08, 0.16, size[1] + 0.08]} />
        <meshStandardMaterial color={ORANGE} roughness={0.4} />
      </mesh>
    </group>
  );
}

function GlassPartition({ position, size, height = 3.0 }) {
  const isHorizontal = size[0] >= size[1];
  const length = isHorizontal ? size[0] : size[1];
  const mullionCount = Math.max(2, Math.floor(length / 4));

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
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[length, 0.2, 0.18]} />
        <meshStandardMaterial color={NAVY} metalness={0.5} />
      </mesh>
      <mesh position={[0, height - 0.08, 0]}>
        <boxGeometry args={[length, 0.16, 0.16]} />
        <meshStandardMaterial color={NAVY} metalness={0.55} />
      </mesh>
      {Array.from({ length: mullionCount + 1 }).map((_, idx) => {
        const mx = -length / 2 + (idx / mullionCount) * length;
        return (
          <mesh key={idx} position={[mx, height / 2, 0]}>
            <boxGeometry args={[0.09, height, 0.14]} />
            <meshStandardMaterial color="#1E293B" metalness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
}

/** 3D Laser Wheel Alignment scissor rack + calibration tower. */
function AlignmentRack({ position, carColor, carType = 'sedan', includeVehicle = true }) {
  return (
    <group position={position}>
      {/* Scissor runway plates */}
      {[-0.95, 0.95].map((rz) => (
        <mesh key={rz} position={[0, 0.16, rz]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 0.24, 0.72]} />
          <meshStandardMaterial color={NAVY} metalness={0.55} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.2, 3.8]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      {/* Orange edge safety strips */}
      <mesh position={[0, 0.05, 1.9]}>
        <boxGeometry args={[6.2, 0.06, 0.14]} />
        <meshStandardMaterial color={ORANGE} />
      </mesh>
      <mesh position={[0, 0.05, -1.9]}>
        <boxGeometry args={[6.2, 0.06, 0.14]} />
        <meshStandardMaterial color={ORANGE} />
      </mesh>
      {/* 3D Laser Camera Tower at front (west side) */}
      <group position={[-3.9, 0, 0]}>
        <mesh position={[0, 1.4, 0]} castShadow>
          <boxGeometry args={[0.38, 2.8, 0.42]} />
          <meshStandardMaterial color={NAVY} metalness={0.5} />
        </mesh>
        <mesh position={[0.12, 2.55, 0]}>
          <boxGeometry args={[0.25, 0.28, 2.8]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0.26, 2.55, -1.1]}>
          <boxGeometry args={[0.08, 0.16, 0.24]} />
          <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[0.26, 2.55, 1.1]}>
          <boxGeometry args={[0.08, 0.16, 0.24]} />
          <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={1.1} />
        </mesh>
      </group>
      {includeVehicle && (
        <Vehicle position={[0, 0.28, 0]} rotation={[0, -Math.PI / 2, 0]} color={carColor} type={carType} />
      )}
    </group>
  );
}

/** Computerised Wheel Balancing Machine with mounted tyre & digital display. */
function WheelBalancer({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Main steel cabinet */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.15, 1.12, 0.78]} />
        <meshStandardMaterial color={NAVY} metalness={0.45} roughness={0.38} />
      </mesh>
      {/* Orange accent panel & top tray */}
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[1.2, 0.08, 0.82]} />
        <meshStandardMaterial color={ORANGE} roughness={0.35} />
      </mesh>
      {/* Digital console monitor upright */}
      <mesh position={[0.25, 1.48, -0.18]} castShadow>
        <boxGeometry args={[0.56, 0.52, 0.14]} />
        <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[0.25, 1.49, -0.1]}>
        <planeGeometry args={[0.42, 0.34]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.65} />
      </mesh>
      {/* Spindle + mounted wheel */}
      <mesh position={[-0.78, 0.68, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.45, 12]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
      </mesh>
      <group position={[-0.92, 0.68, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.24, 16]} />
          <meshStandardMaterial color="#171C25" roughness={0.85} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.22, 0.22, 0.26, 12]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}

/** Stacked steel tyre display rack. */
function TyreRack({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <boxGeometry args={[3.6, 2.8, 0.9]} />
        <meshStandardMaterial color={NAVY} metalness={0.4} roughness={0.5} />
      </mesh>
      {[-1.2, -0.4, 0.4, 1.2].map((tx) => (
        <React.Fragment key={tx}>
          {[0.65, 1.6, 2.45].map((ty) => (
            <mesh key={`${tx}-${ty}`} position={[tx, ty, 0.4]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.32, 0.32, 0.28, 14]} />
              <meshStandardMaterial color="#171C25" roughness={0.85} />
            </mesh>
          ))}
        </React.Fragment>
      ))}
    </group>
  );
}

function InteractivePad({ zone, isSelected, isHovered, onSelect, onHover }) {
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
        <planeGeometry args={[w - 0.1, d - 0.1]} />
        <meshStandardMaterial
          color={isSelected ? ORANGE : isHovered ? '#3B82F6' : zone.color}
          transparent
          opacity={isSelected ? 0.34 : isHovered ? 0.22 : 0.24}
          roughness={0.8}
        />
      </mesh>
    </group>
  );
}

export function AlignmentModel({
  selectedZoneId,
  hoveredZoneId,
  onSelectZone,
  onHoverZone,
  showRoof = false,
  embedded = false,
}) {
  const concreteTex = useMemo(() => createConcreteTexture(10, 8), []);
  const epoxyTex = useMemo(() => createEpoxyTexture('#E2E8F0', '#94A3B8', 6, 4), []);
  const roadTex = useMemo(() => createAsphaltTexture(10, 1), []);
  const bay1CarRef = useRef({ x: 16.2, z: -10 });
  const bay2CarRef = useRef({ x: 1.4, z: 2 });
  const billingCustomerRef = useRef({ x: 4, z: 12 });
  const balCustRef = useRef(null);
  const tyreCustRef = useRef(null);
  const alignSign = useMemo(
    () => createSignboardTexture('GUJAPPA WHEEL ALIGNMENT', '3D Alignment, Balancing & Tyres', NAVY, ORANGE),
    []
  );

  return (
    <group>
      {/* Surrounding site ground (hidden when mounted inside Master Map) */}
      {!embedded && (
        <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[92, 72]} />
          <meshStandardMaterial color="#E5EBF2" roughness={0.95} />
        </mesh>
      )}

      {/* Main plot concrete footprint */}
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[46, 34]} />
        <meshStandardMaterial map={concreteTex} roughness={0.86} />
      </mesh>

      {/* Alignment Bays epoxy floor */}
      <mesh position={[-0.5, 0.018, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[15, 24]} />
        <meshStandardMaterial map={epoxyTex} roughness={0.36} metalness={0.14} />
      </mesh>

      {/* Vertical Pudukkottai – Madurai Road (hidden when embedded in Master Map) */}
      {!embedded && (
        <mesh position={[27.5, 0.01, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
          <planeGeometry args={[56, 8]} />
          <meshStandardMaterial map={roadTex} roughness={0.9} />
        </mesh>
      )}

      {/* Interactive Pads */}
      {ALIGNMENT_ZONES.map((zone) => (
        <InteractivePad
          key={zone.id}
          zone={zone}
          isSelected={selectedZoneId === zone.id}
          isHovered={hoveredZoneId === zone.id}
          onSelect={onSelectZone}
          onHover={onHoverZone}
        />
      ))}

      {/* Outer Perimeter Compound Walls */}
      <CompoundWall position={[0, -16]} size={[44.5, 0.5]} height={3.5} />
      <CompoundWall position={[-22, 0]} size={[0.5, 32.5]} height={3.5} />
      <CompoundWall position={[0, 16]} size={[44.5, 0.45]} height={1.8} />

      {/* East roadside facade signboard */}
      <mesh position={[22.2, 3.6, -4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[11, 1.8]} />
        <meshStandardMaterial map={alignSign} />
      </mesh>

      {/* Glass Interior Section Separations with Functional Sensor-Activated Sliding Glass Doors */}
      {/* Office & Customer Lounge billing glass door (X = -8, Z = +2) */}
      <GlassPartition position={[-8, -7.7]} size={[0.18, 16.6]} height={3.0} />
      <AutoGlassDoor
        position={[-8, 2]}
        axis="z"
        openingWidth={2.8}
        height={3.0}
        trackerRefs={[billingCustomerRef, balCustRef, tyreCustRef]}
        triggerDist={3.8}
      />
      <GlassPartition position={[-8, 5.7]} size={[0.18, 4.6]} height={3.0} />

      {/* Automated Bay Doors separating Waiting Area ↔ 3D Alignment & Wheel Balancing (X = 7) */}
      <GlassPartition position={[7, -14.55]} size={[0.18, 2.9]} height={3.0} />
      <AutoGlassDoor
        position={[7, -10]}
        axis="z"
        openingWidth={6.2}
        height={3.0}
        trackerRefs={[bay1CarRef, billingCustomerRef]}
        triggerDist={6.4}
      />
      <GlassPartition position={[7, -4]} size={[0.18, 5.8]} height={3.0} />
      <AutoGlassDoor
        position={[7, 2]}
        axis="z"
        openingWidth={6.2}
        height={3.0}
        trackerRefs={[bay2CarRef, billingCustomerRef]}
        triggerDist={6.4}
      />
      <GlassPartition position={[7, 6.55]} size={[0.18, 2.9]} height={3.0} />
      <GlassPartition position={[-15, -4]} size={[14, 0.18]} height={3.0} />
      <GlassPartition position={[-15, 8]} size={[14, 0.18]} height={2.8} />
      <GlassPartition position={[-0.5, 8]} size={[15, 0.18]} height={1.2} />
      <GlassPartition position={[14.5, 8]} size={[15, 0.18]} height={1.2} />

      {/* 01 — TYRE INVENTORY RACKS */}
      <TyreRack position={[-18, 0, -12.8]} />
      <TyreRack position={[-12, 0, -12.8]} />
      <TyreRack position={[-18, 0, -7.2]} />
      <TyreRack position={[-12, 0, -7.2]} />

      {/* 02 — OFFICE & CUSTOMER LOUNGE */}
      <mesh position={[-15, 0.52, -0.5]} castShadow>
        <boxGeometry args={[5.5, 0.96, 1.8]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </mesh>
      <mesh position={[-15, 0.45, 4.2]} castShadow>
        <boxGeometry args={[5.2, 0.85, 1.3]} />
        <meshStandardMaterial color={NAVY} />
      </mesh>

      {/* 03 — 3D WHEEL ALIGNMENT BAY: Full Synchronized 5-Stage Cycle (Entry → Service → Pay Bill → Delivery → Exit) */}
      <AlignmentRack position={[0.2, 0, -10]} carColor="#E2E8F0" carType="sedan" includeVehicle={false} />
      <BusinessServiceCycle
        serviceName="3D Alignment"
        carEntryPath={[
          [26.5, -10.0],
          [0.2, -10.0],
        ]}
        carDeliveryPath={[
          [0.2, -10.0],
          [14.2, -10.0],
        ]}
        carExitPath={[
          [14.2, -10.0],
          [26.5, -10.0],
        ]}
        carLiftHeight={0.28}
        customerToLoungePath={[
          [0.2, -7.8],
          [-5.5, -7.8],
          [-5.5, 2.0],
          [-12.6, 3.8],
        ]}
        loungeToOfficePath={[
          [-12.6, 3.8],
          [-12.6, 1.4],
        ]}
        customerToDeliveryPath={[
          [-12.6, 1.4],
          [-5.5, 2.0],
          [-5.5, -7.8],
          [12.5, -7.8],
        ]}
        advisorIntakePos={[2.2, -7.8]}
        shirtColor="#F47700"
        cycleSeconds={46}
        phaseOffset={0.02}
        carRef={bay1CarRef}
        customerRef={billingCustomerRef}
        showStageBadge={!embedded}
      >
        <Vehicle position={[0, 0, 0]} color="#E2E8F0" type="sedan" />
      </BusinessServiceCycle>

      {/* 04 — WHEEL BALANCING AREA (floor mat + balancing machines + live SUV) */}
      <group position={[0.2, 0, 2]}>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12.4, 8.2]} />
          <meshStandardMaterial color="#334155" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.05, 4.1]}>
          <boxGeometry args={[12.4, 0.06, 0.14]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
        <mesh position={[0, 0.05, -4.1]}>
          <boxGeometry args={[12.4, 0.06, 0.14]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
        <WheelBalancer position={[-3.6, 0, -1.6]} rotation={[0, Math.PI / 2, 0]} />
        <WheelBalancer position={[-3.6, 0, 1.8]} rotation={[0, Math.PI / 2, 0]} />
      </group>
      <TrackedBayVehicle
        start={[16.2, 2]}
        end={[1.4, 2]}
        rotationY={-Math.PI / 2}
        axis="x"
        phaseOffset={0.54}
        cycleSeconds={20}
        trackerRef={bay2CarRef}
      >
        <Vehicle position={[0, 0, 0]} color="#092D63" type="suv" />
      </TrackedBayVehicle>

      {/* 05 & 06 — CAR WAITING AREAS (widened lanes aligned cleanly with automatic bay doors) */}
      <Vehicle position={[14.5, 0, -13.4]} rotation={[0, -Math.PI / 2, 0]} color="#FFFFFF" type="suv" />
      <Vehicle position={[14.5, 0, -6.6]} rotation={[0, -Math.PI / 2, 0]} color="#64748B" type="sedan" />
      <Vehicle position={[14.5, 0, -1.4]} rotation={[0, -Math.PI / 2, 0]} color="#1E293B" type="hatchback" />
      <Vehicle position={[14.5, 0, 5.4]} rotation={[0, -Math.PI / 2, 0]} color="#CBD5E1" type="sedan" />

      {/* 07 — YARD */}
      <Vehicle position={[-10, 0, 12]} rotation={[0, Math.PI / 2, 0]} color="#092D63" type="sedan" />
      <Vehicle position={[4, 0, 12]} rotation={[0, Math.PI / 2, 0]} color="#DC2626" type="hatchback" />

      {/* ============================================================
          LIVE ANIMATED TECHNICIANS, ADVISORS & CUSTOMERS (ALIGNMENT)
      ============================================================ */}
      {/* Alignment Bays technicians operating 3D laser towers & inspecting wheels */}
      <AnimatedPerson position={[-3.2, 0, -8.5]} rotationY={-Math.PI / 2} role="worker" action="inspect" phase={0.2} />
      <AnimatedPerson position={[1.4, 0, -7.8]} rotationY={Math.PI} role="worker" action="wrench" phase={1.3} />
      <AnimatedPerson position={[-3.2, 0, 3.6]} rotationY={-Math.PI / 2} role="worker" action="inspect" phase={0.8} />
      <AnimatedPerson position={[1.6, 0, 4.4]} rotationY={Math.PI} role="worker" action="wrench" phase={2.1} />

      {/* Office & Customer Lounge: advisor + seated waiting customers */}
      <AnimatedPerson position={[-15, 0, 1.1]} rotationY={0} role="advisor" action="handover" phase={0.4} />
      <AnimatedPerson position={[-16.4, 0, 3.6]} rotationY={Math.PI} role="customer" action="seated" shirtColor="#2563EB" phase={0.9} />
      <AnimatedPerson position={[-13.4, 0, 3.6]} rotationY={Math.PI} role="customer" action="seated" shirtColor="#10B981" phase={1.7} />

      {/* Tyre Inventory worker walking racks + advisor */}
      <WalkingPerson from={[-19, 0, -10]} to={[-11, 0, -10]} speed={1.3} role="worker" phase={0.5} />
      <AnimatedPerson position={[3.2, 0, 14.1]} rotationY={Math.PI} role="advisor" action="handover" phase={0.2} />

      {/* Reduced, Realistic Service Customers (3D Alignment primary cycle + Wheel Balancing) */}
      <ServiceCustomerFlow
        serviceName="Wheel Balancing"
        badgeColor="#0284C7"
        shirtColor="#0284C7"
        bayPos={[3.4, 4.3]}
        toLoungePath={[[3.4, 4.3], [-5.5, 2.0], [-14.0, 3.8]]}
        toOfficePath={[[-14.0, 3.8], [-14.0, 1.4]]}
        toBayPath={[[-14.0, 1.4], [-5.5, 2.0], [3.4, 4.3]]}
        cycleSeconds={44}
        phaseOffset={0.35}
        trackerRef={balCustRef}
        showBadge={!embedded}
      />

      {/* Toggleable Architectural Roofs over Tyre Inventory, Lounge & Alignment/Balancing Bays */}
      {showRoof && (
        <>
          {/* West Building: Tyre Inventory & Office/Customer Lounge */}
          <ArchitecturalRoof position={[-15, 3.7, -4]} size={[14.4, 24.4]} opacity={0.62} />
          {/* Center Bays: 3D Wheel Alignment & Wheel Balancing */}
          <ArchitecturalRoof position={[-0.5, 3.85, -4]} size={[15.4, 24.4]} opacity={0.58} />
        </>
      )}
    </group>
  );
}
